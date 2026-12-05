# Playbook: Brute-force login attempts
Reference: MITRE ATT&CK T1110 (Brute Force). Project-authored guidance.

Many failed logins from one source in a short window can indicate password guessing, password spraying or credential stuffing. It can also be benign: a user with an expired password, a misconfigured service account, or a monitoring probe.

Investigation steps:
- Check whether any login from the same source IP succeeded after the failures.
- List the usernames targeted: one account suggests guessing, many accounts suggests spraying.
- Check whether the targeted accounts exist and whether they are privileged.
- Compare the source IP with known corporate ranges, VPN exits and service hosts.
- Review whether the same source appears in other alerts in the last 24 hours.
