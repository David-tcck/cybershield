# Playbook: Repeated access denied
Reference: MITRE ATT&CK T1078 (Valid Accounts) is relevant when a valid account probes for access. Project-authored guidance.

Repeated denied-access events for one user or resource can indicate permission probing with a compromised account, but most often reflect a role change, a broken integration or a user following an outdated link.

Investigation steps:
- List the resources that were denied and whether they are sensitive.
- Check recent role or group changes for the user.
- Check whether the requests came from the user's usual source IP and device.
- Ask the user or their manager whether the access was expected.
