#include <stdio.h>
#include <unistd.h>
#include "../utils.h"

int main() {
    FILE* info;
    FILE* passwords;
    FILE* passwordlock;
    FILE* random;
    char str[] = "I modified the file";
    char str2[] = "I modified the file again";

    sleep(1);
    info = fopen("info.txt","r");

    fclose(info);

    sleep(1);
    passwords = fopen("passwords.txt", "r");

    sleep(1);
    remove("dummy.txt");

    sleep(1);
    passwordlock = fopen("passwords.txt.lock", "w");

    sleep(1);
    fwrite(str, 1, sizeof(str), passwordlock);

    fclose(passwordlock);

    sleep(1);
    passwordlock = fopen("passwords.txt.lock", "a");

    sleep(1);
    fwrite(str2, 1, sizeof(str2), passwordlock);

    fclose(passwordlock);

    sleep(1);
    random = fopen("dummy.txt", "w");

    fclose(random);

    sleep(1);
    remove("passwords.txt");

    sleep(1);
    random = fopen("passwords.txt", "w");

    fclose(random);

    sleep(1);
    remove("passwords.txt.lock");








    return 0;
}

