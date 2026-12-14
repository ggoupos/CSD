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


def damage_element(encrypted_data, iv, tag, key, elements_to_damage):
    for element in elements_to_damage:
        if element == 'c':
            # Damage the ciphertext (change one character)
            # Replace the last character with 'X'
            encrypted_data = encrypted_data[:-1] + b'X'
        elif element == 'iv':
            # Damage the IV (change one character)
            # Replace the first character with 'Y'
            iv = b'Y' + iv[1:]
        elif element == 'key':
            # Damage the key (change one character)
            key = key[:-1] + b'Z'  # Replace the last character with 'Z'
        elif element == 'tag':
            # Damage the tag (change one character)
            tag = tag[:-1] + b'W'  # Replace the last character with 'W'

    return encrypted_data, key, iv, tag


def main(args):
    parser = argparse.ArgumentParser(
        description="Encrypt and damage data with the power of Python.")
    parser.add_argument("-p", "--plaintext",
                        help="The plaintext", required=True)
    parser.add_argument(
        "-k", "--key", help="The key in hexadecimal format", required=True)
    parser.add_argument("-e", "--elements", nargs='+', choices=['c', 'iv', 'key', 'tag'],
                        help="Encryption elements to damage", required=True)

    args = parser.parse_args()

    plaintext = bytes.fromhex(args.plaintext)
    key = bytes.fromhex(args.key)

    iv, ciphertext, tag = encrypt(plaintext, key)

    # Damage specified elements
    ciphertext, key, iv, tag = damage_element(
        ciphertext, iv, tag, key, args.elements)

    text = decrypt(ciphertext, key, iv, tag)
    print(f"Plaintext: {plaintext}")


if __name__ == '__main__':
    # Run the main function with command-line arguments
    main(sys.argv[1:])
