#include <stdio.h>
#include <malloc.h>
#include <string.h>
#include "../include/cs457_crypto.h"

#define MAX_SIZE 100

int main(){
    char* plaintext = malloc(sizeof(char) * MAX_SIZE);

    printf("Enter the plaintext: ");
    fgets(plaintext, MAX_SIZE, stdin);

    int plaintext_length = strlen(plaintext);

    char* ciphertext = trithemius_encr(plaintext, plaintext_length);
    printf("Encrypted: ");
    for(int i = 0; i< plaintext_length; i++){
        if(ciphertext[i] < 'A' || ciphertext[i] > 'Z') continue;
        else
            printf("%c", ciphertext[i]);
    }
    printf("\n");

    char* decrypted = trithemius_decr(ciphertext, plaintext_length);
    printf("Decrypted: %s\n", decrypted);

    free(plaintext);
    free(ciphertext);
    free(decrypted);

}

