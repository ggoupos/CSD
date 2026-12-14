import argparse
import sys
from cryptography.hazmat.primitives.ciphers import Cipher, algorithms, modes


def xor(bytes1, bytes2):
    # XOR operation on corresponding bytes of two byte sequences
    result = bytes([a ^ b for a, b in zip(bytes1, bytes2)])
    return result


def encrypt(plaintext, key, iv):
    # Create an AES cipher in ECB mode
    cipher = Cipher(algorithms.AES(key), modes.ECB())
    encryptor = cipher.encryptor()

    prev_block = iv
    ciphertext = b''

    # Iterate over blocks of plaintext
    for i in range(0, len(plaintext), 16):
        block = plaintext[i:i+16]

        # XOR the plaintext block with the previous ciphertext block
        block = xor(block, prev_block)

        # Encrypt the result using AES ECB mode
        encrypted_block = encryptor.update(block)

        # Update the previous ciphertext block for the next iteration
        prev_block = encrypted_block

        # Append the encrypted block to the ciphertext
        ciphertext += encrypted_block

    # Finalize the encryption process
    cipher = encryptor.finalize()
    return ciphertext


def decrypt(ciphertext, key, iv, index):
    # Create an AES cipher in ECB mode for decryption
    cipher = Cipher(algorithms.AES(key), modes.ECB())
    decryptor = cipher.decryptor()

    prev_block = iv
    plaintext = b''
    pos = index * 16

    # Iterate over blocks of ciphertext starting from the specified index
    for i in range(pos, len(ciphertext), 16):
        block = ciphertext[i:i+16]

        # Decrypt the ciphertext block
        decrypted_block = decryptor.update(block)

        # XOR the decrypted block with the previous ciphertext block
        decrypted_block = xor(decrypted_block, prev_block)

        # Update the previous ciphertext block for the next iteration
        prev_block = block

        # Append the decrypted block to the plaintext
        plaintext += decrypted_block

    return plaintext


def validate(plaintext, key, iv, index):
    # Display original plaintext, encrypted ciphertext, and decrypted plaintext
    print(f'Original Plaintext: {plaintext}')
    ciphertext = encrypt(plaintext, key, iv)
    print(f'Ciphertext: {ciphertext}')
    decrypted_text = decrypt(ciphertext, key, iv, index)
    print(f'Decrypted Plaintext: {decrypted_text}')

    # Validate if the original plaintext matches the decrypted plaintext
    if decrypted_text == plaintext:
        print("Original plaintext = Decrypted plaintext")


def main(args):
    # Argument parser for command-line options
    parser = argparse.ArgumentParser(
        description='Decipher the encrypted blocks.')

    # Define command-line options
    parser.add_argument("-p", "--plaintext", required=True,
                        help="The plaintext, encoded in hexadecimal format")
    parser.add_argument("-k", "--key", required=True,
                        help="The key, encoded in hexadecimal format")
    parser.add_argument("-iv", "--iv", required=True,
                        help="The IV, encoded in hexadecimal format")
    parser.add_argument("-i", "--index", required=True,
                        help="The block index")

    # Parse command-line arguments
    args = parser.parse_args()

    # Convert hexadecimal strings to bytes and index to integer
    plaintext = bytes.fromhex(args.plaintext)
    key = bytes.fromhex(args.key)
    iv = bytes.fromhex(args.iv)
    index = int(args.index) - 1  # Subtract 1 to convert to zero-based index

    # Validate the encryption and decryption process
    validate(plaintext, key, iv, index)


if __name__ == '__main__':
    # Run the main function with command-line arguments
    main(sys.argv[1:])
