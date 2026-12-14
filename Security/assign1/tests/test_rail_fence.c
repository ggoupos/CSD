#include <stdio.h>
#include <fcntl.h>
#include <unistd.h>
#include <malloc.h>
#include <string.h>
#include <ctype.h>
#include <stdlib.h>
#include "../include/cs457_crypto.h"

#define MAX_SIZE 100
#define KEY_SIZE 8

char* removeSpecialChars(const char *str) {
    int len = 0;
    const char *p = str;

    while (*p) {
        if (isalnum(*p)) {
            len++;
        }
        p++;
    }

    char *newStr = (char *)malloc((len + 1) * sizeof(char));
    if (newStr == NULL) {
        fprintf(stderr, "Memory allocation failed\n");
        exit(1);
    }

    int i = 0, j = 0;
    while (str[i]) {
        if (isalnum(str[i])) {
            newStr[j++] = str[i];
        }
        i++;
    }
    newStr[j] = '\0';
    return newStr;
}

int main(){
    char* plaintext = malloc(sizeof(char) * MAX_SIZE);

    printf("Enter the plaintext: ");
    fgets(plaintext, MAX_SIZE, stdin);
    int plaintext_length = strlen(plaintext);
    if (plaintext[plaintext_length - 1] == '\n') {
        plaintext[plaintext_length - 1] = '\0';
        plaintext_length--;
    }

    int rails;
    printf("Enter number of rails: ");
    scanf("%d", &rails);

    char* new_plaintext = removeSpecialChars(plaintext);
    int new_plaintext_length = strlen(new_plaintext);

    char* ciphertext = rail_fence_encr(new_plaintext, new_plaintext_length, rails);
    printf("Encrypted: %s\n", ciphertext);

    int ciphertext_length = strlen(ciphertext);

    char* decrypted = rail_fence_decr(ciphertext, ciphertext_length, rails);

    printf("Decrypted: ");
    int counter = 0;
    for(int i =0; i<plaintext_length;i++){
        while(toupper(plaintext[i]) < 'A' || toupper(plaintext[i]) > 'Z' )
            printf("%c", plaintext[i++]);

        printf("%c", decrypted[counter++]);
    }
    printf("\n");

    free(plaintext);
    free(ciphertext);
}



