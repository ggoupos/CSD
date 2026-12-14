from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives import hashes
import argparse
from utils.converter import bytes_to_int, int_to_bytes
import gmpy2


def get_hash_message(message):
    chosen_hash = hashes.SHA256()
    hasher = hashes.Hash(chosen_hash)
    hasher.update(message)
    return hasher.finalize()


def calculate_digital_signature(message, private_key):

    hashed_message = get_hash_message(message)
    message_int = bytes_to_int(hashed_message)

    signature_int = gmpy2.powmod(message_int, private_key.private_numbers(
    ).d, private_key.public_key().public_numbers().n)

    signature_bytes = int_to_bytes(int(signature_int))

    return signature_bytes


def verify_signature(message, signature, public_key):

    hashed_message = get_hash_message(message)

    signature_int = bytes_to_int(signature)

    decrypted_int = gmpy2.powmod(
        signature_int, public_key.public_numbers().e, public_key.public_numbers().n)

    decrypted_bytes = int_to_bytes(int(decrypted_int))

    return hashed_message == decrypted_bytes


def test_signature(private_key, message):
    signature = calculate_digital_signature(message, private_key)
    is_valid = verify_signature(message, signature, private_key.public_key())

    return is_valid


def main():

    parser = argparse.ArgumentParser(
        description='Question 1')
    parser.add_argument('-m', '--message', type=str,
                        help='The message encoded in hexadecimal format', required=True)
    parser.add_argument('-prv', '--private-key', type=str,
                        help='The private key file path in PEM format', required=True)

    args = parser.parse_args()

    original_message = bytes.fromhex(args.message)

    with open(args.private_key, "rb") as key_file:
        private_key = serialization.load_pem_private_key(
            key_file.read(),
            password=None,
        )

    result1 = test_signature(private_key, original_message)
    print(f"Test 1: Sign and Verify with the Same Message - Result: {result1}")

    # Change a single byte
    modified_message = original_message[:10] + b'G' + original_message[11:]

    sign = calculate_digital_signature(original_message, private_key)
    result2 = verify_signature(b'another text', sign, private_key.public_key())
    print(
        f"Test 2: Sign a message  and verify another one - Result: {result2}")

    result3 = verify_signature(
        modified_message, sign, private_key.public_key())
    print(f"Test 3: Sign a message  and modify it - Result: {result3}")


if __name__ == "__main__":
    main()
