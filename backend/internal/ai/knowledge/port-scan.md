# Playbook: Port scan
Reference: MITRE ATT&CK T1046 (Network Service Discovery). Project-authored guidance.

One source connecting to many distinct destination ports in a short time is typical of service discovery. Benign causes include vulnerability scanners, asset inventory tools and load-balancer health checks.

Investigation steps:
- Identify the destination hosts and whether the scan was horizontal (many hosts) or vertical (many ports on one host).
- Check which connection attempts were allowed and which were denied.
- Confirm whether the source is an authorized scanner or inventory system.
- Look for follow-up activity from the same source against any port that answered.
