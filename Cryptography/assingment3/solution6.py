import argparse
from utils.power_analysis import *
from cryptography.hazmat.primitives.asymmetric.rsa import rsa_recover_prime_factors
from cryptography.hazmat.primitives.asymmetric import rsa
import gmpy2
from cryptography.hazmat.primitives.asymmetric import padding
from cryptography.hazmat.primitives import hashes



def get_private_key(d, public_key):
    p, q = rsa_recover_prime_factors(public_key.public_numbers().n, public_key.public_numbers().e, d)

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

def get_private_d(power_trace: list[float]):
    d_bits = "1"
    current = 0

    # skip the samples of idling
    while power_trace[current] < 2:
        current += 1

    while current < len(power_trace):

        time_between = 0

        if power_trace[current] >= 2:
            while power_trace[current] >= 2:
                current += 1
            while power_trace[current] < 2:
                time_between += 1
                current += 1

            # multiplication AND squaring
            if time_between <=5:
                d_bits += "1"
                while power_trace[current] >=2:
                    current +=1
            # ONLY squaring
            else:
                d_bits += "0"
        else:
            current +=1

    private_key = int(d_bits,2)
    return private_key


def main():

    parser = argparse.ArgumentParser(
        description='Question 6')
    parser.add_argument('-m', '--message', type=str,
                        help='The message encoded in hexadecimal format', required=True)

    args = parser.parse_args()

    victim = VictimComputer()
    public_key = victim.get_public_key()

    ciphertext = public_key.encrypt(
        bytes.fromhex(args.message),
        padding.OAEP(
            mgf=padding.MGF1(algorithm=hashes.SHA256()),
            algorithm=hashes.SHA256(),
            label=None
        )
    )

    power_trace = victim.decrypt(ciphertext)
    private_d = get_private_d(power_trace)
    private_key = get_private_key(private_d, public_key)

    plaintext = private_key.decrypt(
        ciphertext,
        padding.OAEP(
            mgf=padding.MGF1(algorithm=hashes.SHA256()),
            algorithm=hashes.SHA256(),
            label=None
        )
    )

    print(len(power_trace))
    print(plaintext)
    print(len(str(private_d)))

if __name__ == "__main__":
    main()
