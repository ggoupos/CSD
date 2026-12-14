#include <stdio.h>
#include <stdlib.h>
#include <unistd.h>
#include <sys/inotify.h>
#include <sys/poll.h>
#include "utils.h"
#include <string.h>

#define MAX_EVENTS 1024
#define EVENT_SIZE (sizeof(struct inotify_event))
#define EVENTS_READ (MAX_EVENTS * (EVENT_SIZE + 16))
#define QUEUE_SIZE 1000

int front = -1;
int rear = -1;

struct events_struct {
    char filename[100];
    char event[30];
};

struct events_struct queue[QUEUE_SIZE];

void check_for_ransomware(char* filename);

void enqueue(char* filename, char* event){
    if(rear ==  QUEUE_SIZE-1){
        logger("Error", "Can't enqueue as the queue is full",NULL);
        exit(8);
    }

    if(front == -1){
        front = 0;
    }

    rear += 1;
    strcpy(queue[rear].filename, filename);
    strcpy(queue[rear].event, event);

}

void monitor(const char* path){
    char events[EVENTS_READ];
    int inotify_params = IN_MODIFY | IN_CREATE | IN_DELETE | IN_OPEN | IN_CLOSE | IN_ACCESS | IN_CLOSE_WRITE | IN_CLOSE_NOWRITE;

    int fd = my_inotify_init(IN_NONBLOCK);
    int wd = my_inotify_add_watch(fd,path, inotify_params);

    struct pollfd fds[1];
    fds[0].fd = fd;
    fds[0].events = POLLIN;

    logger("Info","Monitor directory ", (void*) path);
    logger("Info","Waiting for events...",NULL);
    while(1){
        int poll_number = my_poll(fds,1,-1);

        if(poll_number <= 0) continue;

        if (fds[0].revents == POLLIN) {
            ssize_t len = my_read(fd, events, EVENTS_READ);

            struct inotify_event *event = (struct inotify_event *) events;
            if (event->len) {
                if (event->mask & IN_OPEN) {
                    enqueue(event->name, "opened");
                    printf("File \"%s\" opened.\n", event->name);
                } else if (event->mask & IN_CREATE) {
                    enqueue(event->name, "created");
                    printf("File \"%s\" created.\n", event->name);
                } else if (event->mask & IN_DELETE) {
                    enqueue(event->name, "deleted");
                    printf("File \"%s\" deleted.\n", event->name);
                    check_for_ransomware(event->name);
                } else if (event->mask & IN_MODIFY) {
                    enqueue(event->name, "modified");
                    printf("File \"%s\" modified.\n", event->name);
                }  else if (event->mask & IN_CLOSE) {
                    printf("File \"%s\" closed.\n", event->name);
                }
            }
        }
    }
    inotify_rm_watch(fd, wd);
    close(fd);

}

void check_for_ransomware(char* filename){
    char lockfile[100];
    strcpy(lockfile,filename);
    strcat(lockfile,".lock");

    int stage3 = 0;
    int stage2 = 0;
    int stage1 = 0;

    int i = 0;
    for(i = rear; i > 0; i-- ){
        if(!strcmp(queue[i].filename,lockfile) && !strcmp(queue[i].event,"modified")){
            stage3 = 1;
            break;
        }
    }
    for(; i > 0; i-- ){
        if(!strcmp(queue[i].filename,lockfile) && !strcmp(queue[i].event,"created")){
            stage2 = 1;
            break;
        }
    }
    for(; i > 0; i-- ){
        if(!strcmp(queue[i].filename,filename) && !strcmp(queue[i].event,"opened")){
            stage1 = 1;
            break;
        }
    }

    if(stage1 && stage2 && stage3){
        red();
        printf("[WARN] Ransomware attack detected on file %s\n", filename);
        reset();
    }
}
