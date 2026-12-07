/* DEMO MATERIAL: original sample program for demonstration only. */
#include <stdio.h>
#define MAX 5

int stack[MAX];
int top = -1;

void push(int value) {
    if (top == MAX - 1) { printf("Stack overflow\n"); return; }
    stack[++top] = value;
}

int pop(void) {
    if (top == -1) { printf("Stack underflow\n"); return -1; }
    return stack[top--];
}

void display(void) {
    printf("Stack (top to bottom):");
    for (int i = top; i >= 0; i--) printf(" %d", stack[i]);
    printf("\n");
}

int main(void) {
    push(10); push(20); push(30);
    display();
    printf("Popped: %d\n", pop());
    display();
    return 0;
}
