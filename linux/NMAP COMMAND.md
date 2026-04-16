

# 100 Nmap Commands (Beginner → Expert)

## 1. Basic Scanning

1. `nmap 192.168.1.1` – Scans common ports on a single IP.
    
2. `nmap example.com` – Scans a domain.
    
3. `nmap 192.168.1.1 192.168.1.2` – Scans multiple IPs.
    
4. `nmap 192.168.1.1-50` – Scans a range of IP addresses.
    
5. `nmap 192.168.1.0/24` – Scans an entire subnet.
    
6. `nmap -v 192.168.1.1` – Enables verbose output.
    
7. `nmap -vv 192.168.1.1` – Shows more detailed scan output.
    
8. `nmap -d 192.168.1.1` – Enables debugging information.
    
9. `nmap -sn 192.168.1.0/24` – Performs ping scan only (host discovery).
    
10. `nmap -Pn 192.168.1.1` – Skips host discovery and scans directly.
    

---

## 2. Port Scanning

11. `nmap -p 80 192.168.1.1` – Scans port 80 only.
    
12. `nmap -p 21,22,80 192.168.1.1` – Scans specific ports.
    
13. `nmap -p 1-1000 192.168.1.1` – Scans ports 1 to 1000.
    
14. `nmap -p- 192.168.1.1` – Scans all 65535 ports.
    
15. `nmap --top-ports 100 192.168.1.1` – Scans top 100 common ports.
    
16. `nmap --top-ports 1000 192.168.1.1` – Scans top 1000 ports.
    

---

## 3. Scan Techniques

17. `nmap -sS 192.168.1.1` – TCP SYN stealth scan.
    
18. `nmap -sT 192.168.1.1` – TCP connect scan.
    
19. `nmap -sU 192.168.1.1` – UDP port scan.
    
20. `nmap -sA 192.168.1.1` – ACK scan for firewall rules.
    
21. `nmap -sN 192.168.1.1` – NULL scan.
    
22. `nmap -sF 192.168.1.1` – FIN scan.
    
23. `nmap -sX 192.168.1.1` – Xmas scan.
    
24. `nmap -sW 192.168.1.1` – Window scan.
    
25. `nmap -sM 192.168.1.1` – Maimon scan.
    

---

## 4. Service & Version Detection

26. `nmap -sV 192.168.1.1` – Detects service versions.
    
27. `nmap -sV --version-intensity 5 192.168.1.1` – Medium service detection.
    
28. `nmap -sV --version-intensity 9 192.168.1.1` – Aggressive version detection.
    

---

## 5. OS Detection

29. `nmap -O 192.168.1.1` – Detects operating system.
    
30. `nmap -A 192.168.1.1` – Aggressive scan (OS, version, scripts).
    
31. `nmap --osscan-guess 192.168.1.1` – Guess OS if detection uncertain.
    

---

## 6. Script Scanning (NSE)

32. `nmap --script=default 192.168.1.1` – Runs default scripts.
    
33. `nmap --script=vuln 192.168.1.1` – Runs vulnerability scripts.
    
34. `nmap --script=auth 192.168.1.1` – Authentication related scripts.
    
35. `nmap --script=discovery 192.168.1.1` – Discovery scripts.
    
36. `nmap --script=ftp-anon 192.168.1.1` – Checks FTP anonymous login.
    
37. `nmap --script=http-title 192.168.1.1` – Gets website title.
    
38. `nmap --script=http-enum 192.168.1.1` – Enumerates web directories.
    
39. `nmap --script=ssh-hostkey 192.168.1.1` – Shows SSH key fingerprint.
    
40. `nmap --script=dns-brute 192.168.1.1` – DNS brute force scan.
    

---

## 7. Firewall & Evasion

41. `nmap -f 192.168.1.1` – Fragment packets to evade firewall.
    
42. `nmap --mtu 8 192.168.1.1` – Custom packet size.
    
43. `nmap -D RND:10 192.168.1.1` – Uses decoy IP addresses.
    
44. `nmap -S spoofedIP 192.168.1.1` – Spoofs source IP.
    
45. `nmap --source-port 53 192.168.1.1` – Uses specific source port.
    

---

## 8. Timing & Performance

46. `nmap -T0 192.168.1.1` – Paranoid scan (very slow).
    
47. `nmap -T1 192.168.1.1` – Sneaky scan.
    
48. `nmap -T2 192.168.1.1` – Polite scan.
    
49. `nmap -T3 192.168.1.1` – Normal scan.
    
50. `nmap -T4 192.168.1.1` – Aggressive scan.
    
51. `nmap -T5 192.168.1.1` – Insane speed scan.
    

---

## 9. Output Options

52. `nmap -oN output.txt 192.168.1.1` – Saves normal output.
    
53. `nmap -oX output.xml 192.168.1.1` – Saves XML output.
    
54. `nmap -oG output.gnmap 192.168.1.1` – Saves grepable output.
    
55. `nmap -oA scanresult 192.168.1.1` – Saves all output formats.
    

---

## 10. Host Discovery

56. `nmap -PE 192.168.1.1` – ICMP echo ping.
    
57. `nmap -PP 192.168.1.1` – ICMP timestamp request.
    
58. `nmap -PM 192.168.1.1` – ICMP netmask request.
    
59. `nmap -PS80 192.168.1.1` – TCP SYN ping on port 80.
    
60. `nmap -PA443 192.168.1.1` – TCP ACK ping.
    

---

## 11. Advanced Scanning

61. `nmap -sC 192.168.1.1` – Runs default scripts.
    
62. `nmap -sC -sV 192.168.1.1` – Script + version scan.
    
63. `nmap -O -sV 192.168.1.1` – OS and service detection.
    
64. `nmap -p 80 --script=http-methods 192.168.1.1` – Checks HTTP methods.
    
65. `nmap --script=smb-enum-users 192.168.1.1` – Enumerates SMB users.
    

---

## 12. Vulnerability Detection

66. `nmap --script=vulners 192.168.1.1` – Detects vulnerabilities.
    
67. `nmap --script=smb-vuln* 192.168.1.1` – SMB vulnerability scan.
    
68. `nmap --script=http-vuln* 192.168.1.1` – Web vulnerabilities scan.
    

---

## 13. Specific Service Scanning

69. `nmap -p 21 --script=ftp-anon 192.168.1.1` – FTP anonymous login check.
    
70. `nmap -p 22 --script=ssh-brute 192.168.1.1` – SSH brute force script.
    
71. `nmap -p 25 --script=smtp-commands 192.168.1.1` – SMTP command enumeration.
    
72. `nmap -p 445 --script=smb-os-discovery 192.168.1.1` – SMB OS discovery.
    

---

## 14. Advanced Expert Commands

73. `nmap -A -T4 192.168.1.1` – Fast aggressive scan.
    
74. `nmap -sS -sV -O -p- 192.168.1.1` – Full stealth scan.
    
75. `nmap -sU -sS 192.168.1.1` – UDP + TCP scan.
    
76. `nmap --script=all 192.168.1.1` – Runs all scripts.
    
77. `nmap --traceroute 192.168.1.1` – Shows route to target.
    
78. `nmap --reason 192.168.1.1` – Explains scan results.
    
79. `nmap --open 192.168.1.1` – Shows only open ports.
    
80. `nmap -p- --min-rate 1000 192.168.1.1` – Faster full port scan.
    

---

## 15. Professional Pentesting Commands

81. `nmap -sn -PR 192.168.1.0/24` – ARP scan for live hosts.
    
82. `nmap -sS -T4 -A -v 192.168.1.1` – Full aggressive pentest scan.
    
83. `nmap --script=exploit 192.168.1.1` – Runs exploit scripts.
    
84. `nmap -sS -Pn -n 192.168.1.1` – No DNS resolution scan.
    
85. `nmap --script=banner 192.168.1.1` – Banner grabbing scan.
    

---

## 16. Target File Scanning

86. `nmap -iL targets.txt` – Scans IPs from file.
    
87. `nmap -iR 10` – Scans 10 random hosts.
    
88. `nmap --exclude 192.168.1.5 192.168.1.0/24` – Excludes specific host.
    
89. `nmap --exclude-file blacklist.txt` – Excludes hosts from file.
    

---

## 17. Output & Logging

90. `nmap -oN scan.txt 192.168.1.1` – Saves results in text file.
    
91. `nmap -oX scan.xml 192.168.1.1` – Saves results in XML.
    
92. `nmap -oG scan.gnmap 192.168.1.1` – Saves grepable output.
    

---

## 18. Extra Advanced Tricks

93. `nmap --packet-trace 192.168.1.1` – Shows packets sent/received.
    
94. `nmap --data-length 200 192.168.1.1` – Adds random data to packets.
    
95. `nmap --badsum 192.168.1.1` – Sends packets with bad checksum.
    
96. `nmap --ttl 64 192.168.1.1` – Sets packet TTL value.
    

---

## 19. Expert Level Pentesting

97. `nmap -sS -p- -T4 -A 192.168.1.1` – Full advanced scan.
    
98. `nmap --script=vuln -p- 192.168.1.1` – Full vulnerability scan.
    
99. `nmap -sC -sV -O -p- 192.168.1.1` – Complete enumeration scan.
    
100. `nmap -Pn -A -T5 -p- 192.168.1.1` – Fastest full aggressive scan.
    


Meaning:

- **-sC** → Default scripts
    
- **-sV** → Service version detection
    
- **-O** → OS detection
    
- **-p-** → Scan all ports
    
- **-T4** → Faster scan
    

---