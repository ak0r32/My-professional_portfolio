Here are **100 important Linux commands with very simple one-line definitions**. These are useful from **basic to advanced level** (especially helpful if you are learning Linux for cybersecurity or Kali Linux). 🐧💻

---

# 100 Linux Commands with Simple One-Line Definitions

### File & Directory Commands

1. **pwd** – Shows the current working directory.
    
2. **ls** – Lists files and directories.
    
3. **ls -l** – Shows detailed file information.
    
4. **ls -a** – Shows hidden files.
    
5. **cd** – Changes the current directory.
    
6. **cd ..** – Moves one directory back.
    
7. **cd /** – Moves to root directory.
    
8. **mkdir** – Creates a new directory.
    
9. **rmdir** – Deletes an empty directory.
    
10. **rm** – Deletes files or directories.
    

---

### File Management

11. **touch** – Creates an empty file.
    
12. **cp** – Copies files or directories.
    
13. **mv** – Moves or renames files.
    
14. **cat** – Displays file content.
    
15. **tac** – Displays file content in reverse order.
    
16. **more** – Shows file content page by page.
    
17. **less** – Opens file for easy reading and scrolling.
    
18. **head** – Shows first 10 lines of a file.
    
19. **tail** – Shows last 10 lines of a file.
    
20. **nl** – Displays file with line numbers.
    

---

### Search & Filtering

21. **grep** – Searches text inside files.
    
22. **grep -i** – Searches ignoring case.
    
23. **find** – Searches for files in directories.
    
24. **locate** – Quickly finds files using database.
    
25. **which** – Shows path of a command.
    
26. **whereis** – Finds binary and source files of command.
    
27. **awk** – Powerful text processing tool.
    
28. **sed** – Edits and transforms text in files.
    
29. **cut** – Extracts specific columns from text.
    
30. **sort** – Sorts lines of text.
    

---

### Permissions & Ownership

31. **chmod** – Changes file permissions.
    
32. **chown** – Changes file owner.
    
33. **chgrp** – Changes file group ownership.
    
34. **umask** – Sets default file permissions.
    
35. **stat** – Shows file status information.
    

---

### System Information

36. **uname** – Shows system information.
    
37. **uname -a** – Shows full system details.
    
38. **whoami** – Shows current user.
    
39. **id** – Shows user ID and group ID.
    
40. **hostname** – Displays system hostname.
    
41. **uptime** – Shows system running time.
    
42. **date** – Displays current date and time.
    
43. **cal** – Shows calendar.
    
44. **free** – Shows memory usage.
    
45. **df** – Shows disk space usage.
    

---

### Disk & Storage

46. **du** – Shows disk usage of files.
    
47. **mount** – Mounts file systems.
    
48. **umount** – Unmounts file systems.
    
49. **lsblk** – Shows block devices.
    
50. **fdisk** – Disk partition manager.
    

---

### Process Management

51. **ps** – Shows running processes.
    
52. **ps aux** – Shows all running processes.
    
53. **top** – Displays live system processes.
    
54. **htop** – Interactive process viewer.
    
55. **kill** – Terminates a process.
    
56. **killall** – Kills processes by name.
    
57. **bg** – Runs process in background.
    
58. **fg** – Brings process to foreground.
    
59. **jobs** – Lists background jobs.
    
60. **nice** – Runs process with priority.
    

---

### Networking Commands

61. **ifconfig** – Displays network interface details.
    
62. **ip a** – Shows IP addresses.
    
63. **ping** – Tests network connectivity.
    
64. **traceroute** – Shows route to destination.
    
65. **netstat** – Displays network connections.
    
66. **ss** – Shows socket statistics.
    
67. **curl** – Transfers data from URL.
    
68. **wget** – Downloads files from internet.
    
69. **dig** – DNS lookup tool.
    
70. **nslookup** – Queries DNS servers.
    

---

### Compression & Archiving

71. **tar** – Creates or extracts archive files.
    
72. **gzip** – Compresses files.
    
73. **gunzip** – Decompresses files.
    
74. **zip** – Compresses files into zip format.
    
75. **unzip** – Extracts zip files.
    

---

### User Management

76. **useradd** – Creates a new user.
    
77. **userdel** – Deletes a user.
    
78. **usermod** – Modifies user account.
    
79. **passwd** – Changes user password.
    
80. **groupadd** – Creates a new group.
    
81. **groupdel** – Deletes a group.
    

---

### Package Management

82. **apt update** – Updates package list.
    
83. **apt upgrade** – Upgrades installed packages.
    
84. **apt install** – Installs new package.
    
85. **apt remove** – Removes a package.
    

---

### System Control

86. **shutdown** – Shuts down the system.
    
87. **reboot** – Restarts the system.
    
88. **poweroff** – Powers off the machine.
    

---

### File Viewing & Editing

89. **nano** – Simple command-line text editor.
    
90. **vi** – Advanced text editor.
    
91. **vim** – Improved version of vi editor.
    

---

### Useful Utility Commands

92. **history** – Shows previously executed commands.
    
93. **clear** – Clears terminal screen.
    
94. **alias** – Creates command shortcuts.
    
95. **echo** – Prints text to terminal.
    
96. **env** – Shows environment variables.
    
97. **export** – Sets environment variables.
    
98. **watch** – Runs command repeatedly.
    
99. **time** – Measures command execution time.
    
100. **exit** – Closes the terminal session.

Network Enumeration

1. **arp** – Displays ARP table to see devices on local network.
    
2. **arp -a** – Lists all devices connected in local network.
    
3. **route** – Shows routing table of system.
    
4. **ip route** – Displays network routing information.
    
5. **ip link** – Shows network interfaces.
    
6. **ip neigh** – Shows nearby network devices.
    
7. **ethtool** – Displays network interface settings.
    
8. **nmcli** – Command line network manager.
    
9. **iwconfig** – Displays wireless interface details.
    
10. **iwlist scan** – Scans nearby WiFi networks.
    

---

## Port & Service Investigation

11. **lsof -i** – Shows processes using network ports.
    
12. **lsof -i :80** – Shows process using port 80.
    
13. **ss -tuln** – Lists open TCP/UDP ports.
    
14. **netstat -tulnp** – Shows listening ports and processes.
    
15. **fuser** – Shows which process uses a file or port.
    

---

## System Enumeration (Important in Privilege Escalation)

16. **who** – Shows logged-in users.
    
17. **w** – Shows user activity and login time.
    
18. **last** – Shows login history.
    
19. **lastlog** – Displays last login of users.
    
20. **groups** – Shows groups of current user.
    
21. **sudo -l** – Shows allowed sudo commands.
    
22. **getenforce** – Shows SELinux status.
    
23. **sestatus** – Displays SELinux configuration.
    
24. **dmesg** – Shows kernel messages.
    
25. **lsmod** – Lists loaded kernel modules.
    

---

## File & Permission Enumeration

26. **find / -perm -4000** – Finds SUID files.
    
27. **find / -perm -2000** – Finds SGID files.
    
28. **find / -type f -name "*.conf"** – Searches configuration files.
    
29. **find / -user root** – Finds files owned by root.
    
30. **find / -writable** – Finds writable files.
    
31. **find / -readable** – Finds readable files.
    
32. **getfacl** – Shows file access control list.
    
33. **setfacl** – Sets file permissions using ACL.
    

---

## Password & Credential Discovery

34. **cat /etc/passwd** – Displays system users.
    
35. **cat /etc/shadow** – Shows hashed passwords (root only).
    
36. **strings** – Extracts readable text from binary files.
    
37. **grep password** – Searches files containing passwords.
    
38. **grep -r password /** – Searches password keyword across system.
    

---

## Log Analysis

39. **journalctl** – Displays system logs.
    
40. **journalctl -xe** – Shows detailed system logs.
    
41. **tail -f /var/log/syslog** – Monitors system logs live.
    
42. **tail -f /var/log/auth.log** – Monitors authentication logs.
    
43. **less /var/log/syslog** – Reads system log file.
    

---

## Packet & Traffic Analysis

44. **tcpdump** – Captures network packets.
    
45. **tcpdump -i eth0** – Captures packets from interface.
    
46. **tcpdump port 80** – Captures HTTP traffic.
    
47. **ngrep** – Network packet grep tool.
    
48. **wireshark** – GUI packet analyzer.
    

---

## File Transfer & Remote Interaction

49. **scp** – Securely copies files over SSH.
    
50. **rsync** – Synchronizes files between systems.
    
51. **ssh** – Connects to remote system securely.
    
52. **ssh-keygen** – Generates SSH key pair.
    
53. **ssh-copy-id** – Copies SSH key to remote server.
    

---

## Web Enumeration

54. **curl -I** – Fetches HTTP headers.
    
55. **curl -X POST** – Sends POST request.
    
56. **curl -O** – Downloads file from URL.
    
57. **wget -c** – Resumes interrupted download.
    
58. **whatweb** – Identifies web technologies.
    

---

## Network Scanning Tools

59. **nmap** – Network scanning tool.
    
60. **nmap -sS** – Performs stealth SYN scan.
    
61. **nmap -A** – Aggressive scan with OS detection.
    
62. **nmap -p-** – Scans all ports.
    
63. **nmap --script vuln** – Runs vulnerability scripts.
    

---

## Exploitation Related Tools

64. **searchsploit** – Searches exploit database.
    
65. **msfconsole** – Opens Metasploit framework console.
    
66. **msfvenom** – Generates payloads.
    
67. **hydra** – Password brute force tool.
    
68. **john** – Password cracking tool.
    

---

## System Monitoring

69. **watch** – Repeatedly runs a command.
    
70. **uptime** – Shows system load and uptime.
    
71. **vmstat** – Displays memory and CPU statistics.
    
72. **iostat** – Shows disk I/O statistics.
    
73. **mpstat** – Displays CPU usage.
    

---

## Process Investigation

74. **ps -ef** – Shows detailed process list.
    
75. **pstree** – Displays process tree.
    
76. **top -u root** – Shows root user processes.
    
77. **strace** – Traces system calls of process.
    
78. **ltrace** – Traces library calls of process.
    

---

## Environment & Variables

79. **printenv** – Shows environment variables.
    
80. **set** – Displays shell variables.
    
81. **env | grep PATH** – Shows PATH variable.
    

---

## File Integrity & Hashing

82. **md5sum** – Generates MD5 hash.
    
83. **sha1sum** – Generates SHA1 hash.
    
84. **sha256sum** – Generates SHA256 hash.
    

---

## Reverse Shell & Networking Tricks

85. **nc** – Netcat networking tool.
    
86. **nc -lvp 4444** – Starts listening port.
    
87. **nc IP PORT** – Connects to remote port.
    
88. **socat** – Advanced network relay tool.
    

---

## System Information Gathering

89. **lsusb** – Lists USB devices.
    
90. **lspci** – Lists PCI devices.
    
91. **hostnamectl** – Shows system information.
    

---

## Misc Useful Commands

92. **base64** – Encodes or decodes data.
    
93. **xxd** – Creates hex dump of file.
    
94. **hexdump** – Displays file in hexadecimal.
    
95. **file** – Identifies file type.
    
96. **stat** – Shows detailed file info.
    

---

## Scheduling & Automation

97. **crontab -l** – Lists scheduled cron jobs.
    
98. **crontab -e** – Edits cron jobs.
    
99. **at** – Schedules command execution.
    
100. **watch -n 5** – Runs command every 5 seconds.
    


    

