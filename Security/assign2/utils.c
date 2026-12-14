#include <stdio.h>
#include <time.h>
#include <stdlib.h>
#include <ctype.h>
#include "header.h"
#include "utils.h"
#include <string.h>
#include <sys/inotify.h>
#include <sys/poll.h>
#include <unistd.h>

#define MAX_LINE_READ 1024
#define MAX_PRINTABLE_CHARS 10000000000

FILE *file_open(const char* fullpath){
    FILE *file;
    file = fopen(fullpath, "rb");
    if (file == NULL) {
        logger("Error", "File not found or cannot be opened", (void*)file);
        exit(1);
    }

    return file;
}

int my_inotify_init(int flag){
    int fd = inotify_init1(flag);
    if (fd < 0){
        logger("Error","inotify_init failed. Exiting...",NULL);
        exit(6);
    }
    return fd;
}

int my_inotify_add_watch(int fd, const char* path, int params){
    int wd = inotify_add_watch(fd,path,params);
    if (wd == -1){
        logger("Error","inotify_add_watch failed. Exiting...",NULL);
        exit(6);
    }
    return wd;
}

int my_poll(struct pollfd *fds, nfds_t nfds, int timeout){
    int poll_number = poll(fds,nfds,timeout);
    if(poll_number == -1){
        logger("Error", "poll failed. Exiting...",NULL);
        exit(7);
    }
    return poll_number;
}

ssize_t my_read(int fd, void* buf, size_t nbyte){
    ssize_t len = read(fd,buf,nbyte);
    if(len == -1){
        logger("Error", "read failed. Exiting...",NULL);
        exit(8);
    }
    return len;
}

char *extract_printable(FILE *file){
    char line[MAX_LINE_READ];
    char *printable = (char*)malloc(MAX_PRINTABLE_CHARS * sizeof(char));
    int printableIndex = 0;
    int bytes;
    while((bytes = fread(line,1,sizeof(line),file)) > 0){
        for(int i =0;i<bytes;i++){
            if(isprint(line[i])){
                printable[printableIndex++] = line[i];
            }
        }
    }
    printable[printableIndex] = '\0';

    return printable;
}

void logger(const char* tag, const char* message, void* var) {
    time_t now;
    time(&now);

    char time_str[20];
    strftime(time_str, sizeof(time_str), "%Y-%m-%d %H:%M:%S", localtime(&now));

    if(var == NULL){
        yellow();
        printf("[%s] ", tag);
        reset();
        printf("[%s]: %s\n", time_str, message);
        return;
    }else{
        yellow();
        printf("[%s] ", tag);
        reset();
        printf("[%s]: %s ", time_str, message);
        purple();
        printf("%s\n", (char*) var );
        reset();
    }

}

void print_reported(const char* path, char* name, char* reported_message){
    printf("%s/%s:", path, name);
    red();
    printf("%s\n",reported_message);
    reset();
}

int is_binary(FILE* file) {
    int isBinary = 0;
    int character;
    while ((character = fgetc(file)) != EOF) {
        if (!isprint(character) && !isspace(character)) {
            isBinary = 1;
            break;
        }
    }

    fseek(file, 0, SEEK_SET);
    return isBinary;
}

void print_inspect(const char* name, const char* path, const char *domain, const char* response){
    if(!strstr(response,"\"Status\":0")) return;

    char *fullpath = malloc((strlen(name) + strlen(path)) * sizeof(char) + 2);
    sprintf(fullpath, "%s/%s", path, name);

    FILE *file = file_open(fullpath);

    char *isBinary = is_binary(file) ? "True" :  "False";
    char *result = strstr(response,"Comment") ? "Malware" : "Safe";

    printf("|\t%-25s |\t%-100s |\t%-30s |\t%15s |\t",name,path,domain,isBinary);
    if(strcmp(result,"Safe")){
        red();
        printf("%10s |\n",result);
        reset();
    }
    else{
        green();
        printf("%10s |\n",result);
        reset();
    }
}

void red () {
    printf("\033[1;31m");
}

void yellow() {
        printf("\033[1;33m");
}

void reset () {
    printf("\033[0m");
}

void purple(){
    printf("\033[1;35m");
}

void green(){
    printf("\033[1;32m");
}