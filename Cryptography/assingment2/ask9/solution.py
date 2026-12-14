import argparse
import random
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes


def decrypt(ciphertext, key, iv, tag):
    # Create an AES-GCM decryptor with the provided key, IV, and tag
    decryptor = Cipher(algorithms.AES(key), modes.GCM(iv, tag)).decryptor()

    try:
        # Decrypt the ciphertext
        plaintext = decryptor.update(ciphertext) + decryptor.finalize()
        return plaintext
    except Exception:
        return None


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument(
        '-d', type=int, help='Estimated encryption time in Unix format')
    parser.add_argument('-c', type=str, help='Ciphertext to be cracked')
    parser.add_argument('-t', type=str, help='Tag of the ciphertext')

    args = parser.parse_args()

    estimated_time = args.d
    ciphertext = bytes.fromhex(args.c)
    tag = bytes.fromhex(args.t)

    for millisecs in range(1000):
        for pid in range(10000):
            seed = estimated_time * 0x68793435382d63727970746f + \
                pid * 0x677261706879 + millisecs
            r = random.Random(seed)
            key = r.randbytes(16)
            iv = r.randbytes(12)

            print(f'Try {millisecs}:{pid}')
            decrypted_data = decrypt(ciphertext, key, iv, tag)

            if decrypted_data is not None:
                print(f"Key found: {key.hex()}")
                print(f"IV found: {iv.hex()}")
                print(f"Decrypted data: {decrypted_data.decode('utf-8')}")
                return

    print("Key not found within the specified timeframe.")


if __name__ == "__main__":
    main()
