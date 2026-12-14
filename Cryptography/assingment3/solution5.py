import random
from cryptography.hazmat.primitives.asymmetric import rsa
from cryptography.hazmat.primitives import hashes
from math import ceil
from utils.converter import bytes_to_int, int_to_bytes
import gmpy2


def get_hash_message(message):
    chosen_hash = hashes.SHA256()
    hasher = hashes.Hash(chosen_hash)
    hasher.update(message)
    return hasher.finalize()


class Signer:
    def __init__(self):
        self.private_key = rsa.generate_private_key(
            public_exponent=65537,
            key_size=2048
        )

    def get_public_key(self):
        public_key = self.private_key.public_key()
        return public_key

    def sign(self, blinded_message: int):
        n = self.private_key.public_key().public_numbers().n
        d = self.private_key.private_numbers().d

        blinded_signature = pow(blinded_message, d, n)
        return blinded_signature


class User:
    def __init__(self, Signer):
        self.signer = Signer

    def get_signed_message(self):

        n = self.signer.private_key.public_key().public_numbers().n
        e = self.signer.private_key.public_key().public_numbers().e

        random_message = b'My name is Bond. James Bond'

        # Hash the random message using SHA256.
        hashed_message = get_hash_message(random_message)

        # Convert the hash from bytes to an integer, let that be m.
        m = bytes_to_int(hashed_message)

        # Select a random value r, less than N and relatively prime to N.
        r = random.randint(2, n - 1)

        # Raise r to the public exponent (mod N) and multiply that with m (mod
        # N). Let that be m’. This is the blinded message.
        blinded_message = (int(gmpy2.powmod(r, e, n)) * m) % n

        # Call the Signer object’s sign method with m’ to get the blinded signature, s’.
        blinded_signature = self.signer.sign(blinded_message)

        # Calculate the modular multiplicative inverse of r (mod N) and multiply it
        # with s’ (mod N) to get the unblinded signature as an integer.
        unblinded_signature = (int(gmpy2.invert(r, n)) * blinded_signature) % n

        # Convert the unblinded signature to bytes.
        # Return the unblinded signature and the message, as bytes.
        return int_to_bytes(unblinded_signature), random_message


class Verifier:
    def __init__(self, signer):
        self.signer = signer

    def verify(self, message: bytes, signature: bytes):

        n = self.signer.private_key.public_key().public_numbers().n
        e = self.signer.private_key.public_key().public_numbers().e

        # Hash the message using SHA256.
        hashed_message = get_hash_message(message)
        # Convert the signature from bytes to an integer, let that be s’.
        singature_int = bytes_to_int(signature)

        # Raise s’ to the signer’s public exponent (mod N). As shown in the lecture,
        # this should be the message that was submitted to the signer (in this case
        # it would be its hash). Let that be m.
        m = gmpy2.powmod(singature_int, e, n)

        # Convert the m from integer to bytes, and compare it with the hash.
        m_bytes = int_to_bytes(int(m))

        # Return the result of this comparison. If True, it means that the message
        # was successfully verified, proving the signature was valid.
        return hashed_message == m_bytes


def main():

    # Create a Signer object
    signer = Signer()

    # Create a User and a Verifier object, passing them the Signer object
    user = User(signer)
    verifier = Verifier(signer)

    # Call User’s get_signed_message method to get a message and its signature
    signature, message = user.get_signed_message()
    print("Generated Message:", message)
    print("Generated Signature:", signature.hex())

    # a
    result_1 = verifier.verify(message, signature)

    # b
    result_2 = verifier.verify(b'different message', signature)

    # c
    result_3 = verifier.verify(message, b'damaged signature')\

    # d
    result_4 = verifier.verify(b'damaged message', b'damaged signature')

    print(f'{"a (works fine):"} {result_1}')
    print(f'{"a (damaged message):"} {result_2}')
    print(f'{"a (damage signature):"} {result_3}')
    print(f'{"a (both damage):"} {result_4}')


if __name__ == "__main__":
    main()
