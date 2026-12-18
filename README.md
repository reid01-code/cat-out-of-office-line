# cat-out-of-office-line


A tiny TypeScript program that validates and emits one line: the out-of-office auto-reply a cat leaves behind while its human is on vacation. The program checks the line for length, single-line printable ASCII, required topic phrases, and a suitably feline first-person voice before writing it to `entry.txt`.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```
