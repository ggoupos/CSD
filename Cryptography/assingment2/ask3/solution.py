from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes
import random


def xor(bytes1, bytes2):
    # XOR operation on corresponding bytes of two byte sequences
    result = bytes([a ^ b for a, b in zip(bytes1, bytes2)])
    return result


def encrypt(key, iv, text):
    cipher = Cipher(algorithms.AES(key), modes.CBC(iv))
    encryptor = cipher.encryptor()
    ct = encryptor.update(text) + encryptor.finalize()
    return ct


def decrypt(key, iv, text):
    cipher = Cipher(algorithms.AES(key), modes.CBC(iv))
    decryptor = cipher.decryptor()
    return decryptor.update(text) + decryptor.finalize()


with open("wordlist_1000.txt") as f:
    words = f.readlines()
    message = " ".join([random.choice(words).strip() for _ in range(50)])
    message = message[:48]  # truncate to fit exactly three blocks
    print("Original Message: " + message)


key = b'youwillneverfind'
iv = key

ciphertext = encrypt(key, iv, bytes(message, 'utf-8'))

modified_ciphertext = ciphertext[:16] + b'\x00' * 16 + ciphertext[:16]

decrypted_sequence = decrypt(key, iv, modified_ciphertext)

info_we_need = xor(decrypted_sequence[:16], decrypted_sequence[32:])
result = decrypt(info_we_need, info_we_need, ciphertext)

print("Recovered Message: " + result.decode('utf-8'))
