#include <stdio.h>
#include <malloc.h>
#include <string.h>
#include "cs457_crypto.h"

#define MAX_SIZE 100

int main(){
    char* plaintext = malloc(sizeof(char) * MAX_SIZE);

    printf("Enter the plaintext: ");
    fgets(plaintext, MAX_SIZE, stdin);

    int plaintext_length = strlen(plaintext);

    char* ciphertext = affine_encr(plaintext, plaintext_length);
    printf("Encrypted: %s\n", ciphertext);
    char* decrypted = affine_decr(ciphertext, plaintext_length);
    printf("Decrypted: %s\n", decrypted);

    free(plaintext);
    free(ciphertext);
    free(decrypted);

}

