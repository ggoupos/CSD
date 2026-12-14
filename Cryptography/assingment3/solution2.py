import argparse
from cryptography.hazmat.primitives.asymmetric import rsa
from utils.key_generator import fermat_vulnerable
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives import serialization
import gmpy2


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


def main():
    parser = argparse.ArgumentParser(
        description='Question 2')
    parser.add_argument('-m', '--message', type=str,
                        help='The message encoded in hexadecimal format', required=True)
    parser.add_argument('-prv', '--private-key', type=str,
                        help='The file path where the private key will be saved', required=True)

    args = parser.parse_args()

    vuln_key = fermat_vulnerable()
    private_key = get_private_key(vuln_key)

    ciphertext = vuln_key.encrypt(
        bytes.fromhex(args.message),
        padding.OAEP(
            mgf=padding.MGF1(algorithm=hashes.SHA256()),
            algorithm=hashes.SHA256(),
            label=None
        )
    )
    plaintext = private_key.decrypt(
        ciphertext,
        padding.OAEP(
            mgf=padding.MGF1(algorithm=hashes.SHA256()),
            algorithm=hashes.SHA256(),
            label=None
        )
    )

    print(f'Plaintext:  {plaintext}')

    pem = private_key.private_bytes(
        encoding=serialization.Encoding.PEM,
        format=serialization.PrivateFormat.PKCS8,
        encryption_algorithm=serialization.BestAvailableEncryption(
            b'mypassword')
    )

    with open(args.private_key, "wb") as pem_file:
        pem_file.write(pem)

    print(f"Private key saved to {args.private_key}")


if __name__ == "__main__":
    main()
