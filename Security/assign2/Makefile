CFLAGS = -g
OBJ = scan.o main.o inspect.o monitor.o slice.o utils.o unlock.o
LDFLAGS = -lssl -lcrypto -lcurl

antivirus: $(OBJ)
	@gcc $(CFLAGS) $^ -o $@ $(LDFLAGS)
	@mv *.o obj/

%.o: %.c header.h utils.h
	@gcc $(CFLAGS) -c $< -o $@ $(LDFLAGS)
	
run: antivirus
	./antivirus $(filter-out $@, $(MAKECMDGOALS))

%:
	@true

clean:
	@-rm obj/* *.o antivirus