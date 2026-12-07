/* DEMO MATERIAL: original sample program for demonstration only. */
#include <stdio.h>
#define SIZE 4

int queue[SIZE];
int front = 0, count = 0;

void enqueue(int value) {
    if (count == SIZE) { printf("Queue full\n"); return; }
    queue[(front + count) % SIZE] = value;
    count++;
}

int dequeue(void) {
    if (count == 0) { printf("Queue empty\n"); return -1; }
    int value = queue[front];
    front = (front + 1) % SIZE;
    count--;
    return value;
}

int main(void) {
    enqueue(1); enqueue(2); enqueue(3); enqueue(4);
    printf("Dequeued %d\n", dequeue());
    printf("Dequeued %d\n", dequeue());
    enqueue(5); enqueue(6);              /* wraps around */
    while (count > 0) printf("Dequeued %d\n", dequeue());
    return 0;
}
