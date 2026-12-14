import random
import time
import os
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes


def encrypt(plaintext, key, iv):

    # Create an AES-GCM encryptor with the provided key and IV
    encryptor = Cipher(algorithms.AES(key), modes.GCM(iv)).encryptor()

    # Encrypt the plaintext
    ciphertext = encryptor.update(plaintext) + encryptor.finalize()

    return ciphertext, encryptor.tag


plaintext = bytes.fromhex(
    "596f75206f6e6c79206c697665206f6e63652c2062757420696620796f7520646f2069742072696768742c206f6e636520697320656e6f7567682e3030303030")
seconds = int(time.time())
millisecs = int(time.time()*1000) % 1000
pid = os.getpid() % 10000
seed = seconds*0x68793435382d63727970746f + pid*0x677261706879 + millisecs
r = random.Random(seed)
key = r.randbytes(16)
iv = r.randbytes(12)
cihpertext, tag = encrypt(plaintext, key, iv)

print(
    f'Cipher: {cihpertext.hex()} \nTag: {tag.hex()}\nTime: {seconds}\nMillisecs: {millisecs}')
