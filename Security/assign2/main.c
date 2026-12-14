#include "header.h"
#include "utils.h"
#include <stdio.h>
#include <string.h>
#include <stdlib.h>

#define MAX_FILES 1000000
#define MAX_INFECTED_FILES 10000
#define QUEUE_SIZE 1000

int files_counter = 0;
int md5_counter = 0;
int sha256_counter = 0;
int bitcoin_counter = 0;
int virus_counter = 0;
int a = 0;
int b = 0;
int key = 0;

int main(int argc, char *argv[])
{
    char files[MAX_FILES];

    if (argc < 2) {
        printf("Usage: ./antivirus [ACTION] [FOLDER_NAME]/[COORDINATES]\n Few arguments\n");
        return -1;
    }
    else if(!strcmp(argv[1],"scan")){
        logger("Info", "Application Started",NULL);
        logger("Info", "Scanning directory",argv[2]);
        logger("Info", "Searching...",NULL);
        printf("\n");

        scan(argv[2]);

        char infected[MAX_INFECTED_FILES];
        int total_hits = md5_counter+sha256_counter+bitcoin_counter+virus_counter;
        sprintf(files, "%d", files_counter);
        sprintf(infected, "%d", total_hits);

        printf("\n");
        logger("Info", "Operation finished",NULL);
        logger("Info", "Files processed",files);
        logger("Info", "Infected files found",infected);
    }
    else if(!strcmp(argv[1],"monitor")){
        logger("Info", "Application Started",NULL);
        monitor(argv[2]);

    }
    else if(!strcmp(argv[1],"inspect")){
        logger("Info", "Application Started",NULL);
        logger("Info", "Scanning directory",argv[2]);
        logger("Info", "Searching...",NULL);

        printf("\n|\t%-25s |\t%-100s |\t%-30s |\t%15s |\t%10s |\n","FILE","PATH","DOMAIN","EXECUTABLE","RESULT");
        for(int i = 0 ; i< 204; i++) printf("=");
        printf("\n");

        inspect(argv[2]);
        sprintf(files, "%d", files_counter);

        printf("\n");
        logger("Info", "Operation finished",NULL);
        logger("Info", "Files processed",files);
    }
    else if(!strcmp(argv[1],"slice")){
        logger("Info", "Application Started",NULL);
        logger("Info", "Generating shares for key",argv[2]);
        printf("\n");

        slice(atoi(argv[2]));

        printf("\n");
        logger("Info", "Shares generated",argv[2]);
    }
    else if(!strcmp(argv[1],"unlock")){
        logger("Info", "Application Started",NULL);
        char arg_counter[100];
        sprintf(arg_counter, "%d", argc - 2);
        logger("Info", "Different shares received: ",arg_counter);

        unlock(argv[2], argv[3], argv[4]);

        char a_char[100];
        char b_char[100];
        char key_char[100];
        sprintf(a_char, "%d", a);
        sprintf(b_char, "%d", b);
        sprintf(key_char, "%d", key);

        logger("Info", "Computed that a =",a_char);
        logger("Info", "Computed that b =",b_char);
        logger("Info", "Encryption key is:",key_char);


    }
    else{
        printf("Usage: ./antivirus [ACTION] [FOLDER_NAME]/[COORDINATES]\n Wrong action\n");
        return -2;
    }

    return 0;
}