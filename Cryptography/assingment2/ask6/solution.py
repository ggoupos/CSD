import argparse
import sys
import os
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes


def encrypt(plaintext, key, associated_data):
    # Generate a random 96-bit (12-byte) Initialization Vector
    iv = os.urandom(12)

    # Create an AES-GCM encryptor with the provided key and IV
    encryptor = Cipher(algorithms.AES(key), modes.GCM(iv)).encryptor()

    encryptor.authenticate_additional_data(associated_data)

    # Encrypt the plaintext
    ciphertext = encryptor.update(plaintext) + encryptor.finalize()

    return iv, ciphertext, encryptor.tag


def decrypt(ciphertext, key, iv, tag, associated_data):
    # Create an AES-GCM decryptor with the provided key, IV, and tag
    decryptor = Cipher(algorithms.AES(key), modes.GCM(iv, tag)).decryptor()

    decryptor.authenticate_additional_data(associated_data)

    # Decrypt the ciphertext
    plaintext = decryptor.update(ciphertext) + decryptor.finalize()

    return plaintext


def damage_data(encrypted_data, iv, tag, key, ad, elements_to_damage):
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
        elif element == 'ad':
            # Damage the tag (change one character)
            ad = ad[:-1] + b'J'  # Replace the last character with 'J'

    return encrypted_data, key, iv, tag, ad


def main(args):
    parser = argparse.ArgumentParser(
        description="Encrypt, decrypt, or damage data with the power of Python.")
    parser.add_argument("-e", action="store_true",
                        help="Encrypt the plaintext and print the ciphertext, IV, and tag")
    parser.add_argument("-d", action="store_true",
                        help="Decrypt the ciphertext and print the plaintext")
    parser.add_argument("-c", action="store_true",
                        help="Damage the data and try decrypting")
    parser.add_argument(
        "-t", "--text", help="The text, encoded in hexadecimal format (plaintext or ciphertext)", required=True)
    parser.add_argument("-a", "--associated_data",
                        help="The Associated Data", default="")
    parser.add_argument(
        "-k", "--key", help="The key, encoded in hexadecimal format", required=True)
    parser.add_argument(
        "-iv", "--iv", help="The IV, used in decryption or corruption mode", default="")
    parser.add_argument(
        "-g", "--tag", help="The tag, used in decryption or corruption mode", default="")
    parser.add_argument("-m", "--elements", nargs='+', choices=['c', 'iv', 'key', 'tag', 'ad'],
                        help="Encryption elements to damage", default=[])

    args = parser.parse_args()

    if args.e:
        text = bytes.fromhex(args.text)
        key = bytes.fromhex(args.key)
        associated_data = bytes.fromhex(args.associated_data)

        # Encryption mode
        iv, ciphertext, tag = encrypt(
            text, key, associated_data)
        print(
            f"Ciphertext: {ciphertext.hex()}\nIV: {iv.hex()}\nTag: {tag.hex()}")
    elif args.d:
        # Decryption mode
        text = bytes.fromhex(args.text)
        key = bytes.fromhex(args.key)
        associated_data = bytes.fromhex(args.associated_data)
        iv = bytes.fromhex(args.iv)
        tag = bytes.fromhex(args.tag)
        plaintext = decrypt(text, key, iv,
                            tag, associated_data)
        print(f"Plaintext: {plaintext}")
    elif args.c:
        # Corruption mode
        text = bytes.fromhex(args.text)
        key = bytes.fromhex(args.key)
        associated_data = bytes.fromhex(args.associated_data)
        tag = bytes.fromhex(args.tag)
        iv = bytes.fromhex(args.iv)
        text, key, iv, tag, associated_data = damage_data(
            text, iv, tag, key, associated_data, args.elements)

        plaintext = decrypt(text, key,
                            iv, tag, associated_data)
        print("Decrypted Plaintext from Damaged Data:", plaintext)


if __name__ == '__main__':
    # Run the main function with command-line arguments
    main(sys.argv[1:])
