import argparse
from cryptography.hazmat.primitives.asymmetric import rsa
from utils.converter import bytes_to_int, int_to_bytes
from utils.key_generator import fermat_vulnerable
from cryptography.hazmat.primitives import hashes
import gmpy2


def get_hash_message(message):
    chosen_hash = hashes.SHA256()
    hasher = hashes.Hash(chosen_hash)
    hasher.update(message)
    return hasher.finalize()


def fermat_factorization(n):
    a = gmpy2.isqrt(n) + 1
    b2 = a**2 - n

    while not gmpy2.is_square(b2):
        a += 1
        b2 = a**2 - n

    factor1 = a - gmpy2.isqrt(b2)
    factor2 = a + gmpy2.isqrt(b2)

    return int(factor1), int(factor2)


def get_private_key(public_key):
    p, q = fermat_factorization(public_key.public_numbers().n)

    fn = (p-1) * (q-1)

    d = gmpy2.powmod(public_key.public_numbers().e, -1, fn)

    dmq1 = d % (q - 1)

    dmp1 = d % (p - 1)

    iqmp = gmpy2.invert(q, p)

    rsa_private_numbers = rsa.RSAPrivateNumbers(
        p=p,
        q=q,
        d=int(d),
        dmp1=int(dmp1),
        dmq1=int(dmq1),
        iqmp=int(iqmp),
        public_numbers=rsa.RSAPublicNumbers(
            e=public_key.public_numbers().e, n=public_key.public_numbers().n),
    )

    private_key = rsa_private_numbers.private_key()

    return private_key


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


def get_modified_and_signature(message, public_key):

    message_array = bytearray(message)
    message_array[0] = ord('G')
    modified_message = bytes(message_array)

    private_key = get_private_key(public_key)

    signature = calculate_digital_signature(modified_message, private_key)

    return modified_message, signature


def main():
    parser = argparse.ArgumentParser(
        description='Question 3')
    parser.add_argument('-m', '--message', type=str,
                        help='The message encoded in hexadecimal format', required=True)

    args = parser.parse_args()

    vuln_key = fermat_vulnerable()

    message, signature = get_modified_and_signature(
        bytes.fromhex(args.message), vuln_key)

    result = verify_signature(message, signature, vuln_key)

    print(result)


if __name__ == "__main__":
    main()
