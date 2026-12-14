#include <stdio.h>
#include <sys/poll.h>

void print_reported(const char* path, char* name, char* reported_message);
void print_inspect(const char* name, const char* path, const char *domain, const char* response);
void filter_dns_records(const char *input_file);
void logger(const char* tag, const char* message, void* var);
void red();
void yellow();
void reset();
void purple();
void green();

int my_inotify_init(int flag);
int my_inotify_add_watch(int fd, const char* path, int params);
int my_poll(struct pollfd *fds, nfds_t nfds, int timeout);
ssize_t my_read(int fd, void* buf, size_t nbyte);

char *extract_printable(FILE *file);

FILE *file_open(const char* fullpath);

int is_binary(FILE* file);
