import ipaddress
import platform
import socket
import subprocess
from concurrent.futures import ThreadPoolExecutor, as_completed


def ping(ip: str) -> bool:
    flag = '-n' if platform.system().lower() == 'windows' else '-c'
    timeout_flag = '-w' if platform.system().lower() == 'windows' else '-W'
    timeout_val = '300' if platform.system().lower() == 'windows' else '1'
    result = subprocess.run(
        ['ping', flag, '1', timeout_flag, timeout_val, ip],
        capture_output=True, text=True
    )
    return result.returncode == 0


def resolve_hostname(ip: str) -> str:
    try:
        return socket.gethostbyaddr(ip)[0]
    except Exception:
        return ip


def scan_network(cidr: str, max_hosts: int = 254) -> list[dict]:
    try:
        network = ipaddress.ip_network(cidr, strict=False)
    except ValueError as e:
        raise ValueError(f'Invalid CIDR: {e}')

    hosts = list(network.hosts())[:max_hosts]
    alive = []

    def check(ip):
        ip_str = str(ip)
        if ping(ip_str):
            return {'ip': ip_str, 'hostname': resolve_hostname(ip_str)}
        return None

    with ThreadPoolExecutor(max_workers=50) as executor:
        futures = {executor.submit(check, ip): ip for ip in hosts}
        for future in as_completed(futures):
            result = future.result()
            if result:
                alive.append(result)

    return sorted(alive, key=lambda x: ipaddress.ip_address(x['ip']))
