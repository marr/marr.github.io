---
title: "A Saturday Morning Post-Quantum Workshop"
description: One morning with a Cursor/Grok agent, a homelab GitOps repo, and the short list of classical keys worth fixing before lunch.
date: 2026-12-05T00:00:00.000Z
---

**ai;dr:** Woke up, pointed a Grok bot at the homelab, and by 9am TLS and SSH preferred hybrid ML-KEM, the origin certs were P-384, and every secret in git had a hybrid Age wrap beside the old one. Login tokens and cluster CAs stayed classical on purpose.

Saturday morning. Coffee. The homelab has been boring for months, which is the compliment I pay Flux. The interesting question this week was quieter: if someone recorded today's handshakes and unwrapped them on a future quantum machine, which of my keys would still be worth having?

I did not want to spend the morning grepping YAML for curve names. I pointed a Cursor cloud agent — a Grok bot I keep as a post-quantum project — at the GitOps repo and told it to inventory every public-key algorithm against a short allowlist: ML-KEM, ML-DSA, and two classical stopgaps (P-384 and RSA-3072) for the places those NIST algorithms cannot land yet. Symmetric stuff (AES-GCM payloads, secretbox) stayed off the list. Hand-rolled crypto was forbidden before it started.

It came back with a readiness audit and a migration plan cut into small slices. Twenty-eight findings. No ML-KEM and no ML-DSA anywhere in the config. The highest-priority ones were the harvest-now, decrypt-later paths: TLS key exchange, SSH key exchange, and the Age wrap around every SOPS file in git. Signatures and cluster CAs came later, because those need a platform that can actually issue the new keys.

The rest of the morning was a workshop. One slice, verify it, next slice. The bot had already found the issues. My job was to land the ones a homelab can land on a Saturday, and to leave the ones that would brick login or the cluster roots of trust on the bench.

## Ground rules, written down first

The plan had three rules, and they earned their keep before noon.

Every change had to be a released flag in something I already run: Traefik, Flux, Gitea, Age, SOPS. A clever wrapper around a KEM is how you get a new bug and an old algorithm.

Classical fallbacks stay in the preference list. Hybrid first, then the curves and KEX names the old clients still speak. Dropping them is a later morning, after I know who would break.

Where ML-DSA does not exist yet, the stopgap is P-384 (or RSA-3072, if the tool allows it). That is an authentication patch. It does nothing for the recorded-handshake problem. Key exchange and key wrapping are the work that matters this decade.

## TLS, before the second cup

Origin Traefik was one patch behind the Go release that knows the hybrid groups. The patch the docs name, `v3.7.21`, was not published. Current stable was `v3.8.0`, which already has the Curve IDs and the hybrid defaults. Chart stayed put. Image tag moved.

Then an explicit `TLSOption` named `default`, which Traefik applies to every router that does not pick its own. TLS 1.3 as the floor. Hybrid groups first:

```yaml
minVersion: VersionTLS13
curvePreferences:
  - X25519MLKEM768
  - SecP256r1MLKEM768
  - SecP384r1MLKEM1024
  - X25519
  - CurveP256
  - CurveP384
  - CurveP521
```

Setting `curvePreferences` replaces Go's defaults, so the classical lines are load-bearing. A PQ-only list would have been a clever way to lock out the phone that updates last.

After Flux reconciled, a client that offers `X25519MLKEM768` negotiated it: on the DNS-only hosts, on DNS-over-TLS, and on the Cloudflare-proxied names, origin side. A client that only offers X25519 still connected. TLS 1.2 got refused, which was the point of the floor.

Cloudflare's edge certificates are still P-256. That signature is theirs. What I can see from the origin is the key exchange, and that part now prefers the hybrid when the client asks for it.

## SSH, which was already halfway there

Flux syncs the repo from GitHub over SSH. Gitea is the other SSH server, for humans and Actions. Both peers already advertised `mlkem768x25519-sha256`. A current OpenSSH client already negotiated it. The gap was that the preference lived in defaults, not in git, so the next image bump could reshuffle it without anyone noticing.

Two lines of config. Flux's source-controller got `--ssh-kex-algos` with the ML-KEM hybrid first and the classical names kept behind it. Gitea got the same order in `SSH_SERVER_KEY_EXCHANGES`. Empty would have meant "trust the Go default," which today includes the hybrid and tomorrow might not, in a way I would fail to notice.

A live check negotiated `mlkem768x25519-sha256` to both GitHub and Gitea. An offer of only that algorithm also succeeded, which is how I know the preference is real and the fallbacks are there on purpose.

The host keys did not move. Gitea's host key is still a classical RSA key. GitHub's is still Ed25519. The Flux deploy key happened to already be P-384, which is the auth stopgap, and I left it alone. Key exchange this morning. Signatures when ML-DSA has somewhere to live.

## Certificates, the part with a twenty-five-second outage

Traefik's ACME resolver had no `keyType`, so Let's Encrypt leaves came out RSA-4096. Fine for 2016. Outside the allowlist now, and the wrong shape for a stopgap: Traefik will issue EC384, and it will not issue RSA-3072. P-384 it is.

```text
--certificatesresolvers.<resolver>.acme.keyType=EC384
```

That flag does nothing to certificates already on disk. Renewal is "about thirty days before expiry," and these leaves were not due. Forcing it meant keeping the ACME account, clearing the stored certificate list, and restarting Traefik so it asked again.

The blip was about twenty-five seconds. DNS-over-TLS complained about an unknown issuer in the middle of it, then the new leaf landed. Every origin certificate in that store came back ECDSA P-384, including the DoT listener. Cloudflare-proxied hostnames still present Cloudflare's P-256 certificate to browsers. The origin copy of those names is P-384, which is the copy I operate.

## Secrets in git, the careful one

SOPS payloads are AES-GCM. The quantum-relevant part is the Age recipient that wraps the data key. Every encrypted file in the repo was wrapped to a single X25519 identity. Age 1.4, SOPS 3.13, and Flux's kustomize-controller (already on a 1.9 release that can decrypt hybrid Age) all speak a hybrid recipient: ML-KEM-768 combined with X25519.

The tempting mistake is to generate the new key and delete the old one in the same commit. Flux decrypts with a cluster secret. If that secret does not have the new identity yet, the next reconcile cannot read its own config, and Saturday becomes a restore drill.

The other tempting mistake is the raw `age` CLI. It refuses to encrypt to a classical recipient and a hybrid recipient in one shot. SOPS does not. It wraps the data key once per recipient. So the cutover is:

1. Generate a hybrid identity on the operator machine. It stays out of git.
2. List both recipients in `.sops.yaml`.
3. `sops updatekeys` across the encrypted files, so each one carries both wraps.
4. Put the hybrid identity next to the classical one in Flux's decryption secret, and watch the Kustomizations reconcile.
5. Prove a decrypt that can see only the hybrid key.

That is as far as this morning went. Dual-encrypt is in git. The files are still only as strong as the X25519 wrap, and git history still has the old wrap of the old data key. Retiring the classical recipient is a second change: drop it from `.sops.yaml`, update keys, then `sops rotate` so the data key itself is new. Long-lived secret *values* that have been in history under the old wrap are a separate rotation, on whatever timeline I actually care about them staying secret.

## What I left on the bench

The audit was honest about the things a config PR cannot fix.

The identity provider signs OIDC tokens with RS256 and a 2048-bit RSA key, hardcoded in the version I run and still hardcoded upstream. There is no environment variable for P-384 or ML-DSA. Forward-auth cookies are a different story from the tokens. I am not going to fork a login service on a Saturday to swap a JWK.

Talos and Kubernetes are the roots of trust, and they are still classical: cluster and etcd CAs on P-256, the machine CA on Ed25519, the service-account key on RSA-4096. Upstream has started landing ML-DSA for the Talos API itself, behind a flag that needs a newer Talos than this cluster runs, and that flag explicitly leaves Kubernetes and etcd PKI alone until those components can speak it. The reference machine configs in the repo are evidence of what the cluster was born with. Editing those PEMs would feel like progress and would change nothing on the nodes.

Admission-webhook certificates, image signatures, and "turn off every classical fallback" are the same shape of work. They wait on a peer, a chart flag, or a measurement that says the old clients are gone.

## What post-quantum meant before lunch

A recorded TLS or SSH handshake from this morning, against a client that offered the hybrid, is wrapped in ML-KEM plus the classical curve. A recorded handshake from last month was X25519 alone. The SOPS files in git now have a hybrid wrap sitting beside the old one, waiting for the day I trust Flux with only the new key and rotate the data keys out from under the history.

The signatures are mostly where I found them. P-384 on the origin leaves is a better classical key. It is a stopgap with a calendar, not a quantum migration. Cluster CAs and the login tokens are waiting on upstream, which is the correct kind of waiting.

The useful part of the morning was the project that went first. A Grok bot with the repo, a written allowlist, and instructions to inventory rather than invent crypto, produced a list I could work top to bottom with a verify step after each slice. I would have found the Traefik pin. I would have missed half of the rest, or found it in the wrong order, or "fixed" the cluster CA by editing a YAML file that Talos does not read.

Next Saturday, if I am in the mood, is the Age retirement: drop the classical recipient, rotate the data keys, and then decide which secret values are old enough to assume someone kept the ciphertext. The cluster roots of trust can wait until Talos ships a rotation I am willing to run with a dry run first.
