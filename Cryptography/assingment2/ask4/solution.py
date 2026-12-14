import argparse
import sys
import os
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes


def encrypt(plaintext, key):
    # Generate a random 96-bit (12-byte) Initialization Vector
    iv = os.urandom(12)

    # Create an AES-GCM encryptor with the provided key and IV
    encryptor = Cipher(algorithms.AES(key), modes.GCM(iv)).encryptor()

    # Encrypt the plaintext
    ciphertext = encryptor.update(plaintext) + encryptor.finalize()

    return iv, ciphertext, encryptor.tag


def decrypt(ciphertext, key, iv, tag):
    # Create an AES-GCM decryptor with the provided key, IV, and tag
    decryptor = Cipher(algorithms.AES(key), modes.GCM(iv, tag)).decryptor()

    # Decrypt the ciphertext
    plaintext = decryptor.update(ciphertext) + decryptor.finalize()

    return plaintext


def main(args):
    parser = argparse.ArgumentParser(
        description="Encrypt or decrypt text using AES-GCM.")

    parser.add_argument("-e", "--encrypt",
                        action="store_true", help="Encrypt mode")
    parser.add_argument("-d", "--decrypt",
                        action="store_true", help="Decrypt mode")
    parser.add_argument("-t", "--text", required=True,
                        help="Text in hexadecimal format")
    parser.add_argument("-k", "--key", required=True,
                        help="Key in hexadecimal format")
    parser.add_argument(
        "-iv", "--iv", help="Initialization Vector in hexadecimal format (used in decryption)")
    parser.add_argument(
        "-g", "--tag", help="Tag accompanying the data (used in decryption)")

    args = parser.parse_args()

    text = bytes.fromhex(args.text)
    key = bytes.fromhex(args.key)

    if args.encrypt:
        # Handle encryption
        iv, ciphertext, tag = encrypt(text, key)
        print(
            f"Ciphertext: {ciphertext.hex()}\nIV: {iv.hex()}\nTag: {tag.hex()}")

        plaintext = decrypt(ciphertext, key, iv, tag)
        print(f"Plaintext: {plaintext}")

    elif args.decrypt:
        # Handle decryption
        iv = bytes.fromhex(args.iv)
        tag = bytes.fromhex(args.tag)
        plaintext = decrypt(text, key, iv, tag)
        print(f"Plaintext: {plaintext}")

    else:
        print("Specify either -e for encryption or -d for decryption.")


if __name__ == '__main__':
    # Run the main function with command-line arguments
    main(sys.argv[1:])
