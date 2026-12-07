/* DEMO MATERIAL: original sample program for demonstration only. */
#include <stdio.h>
#include <stdlib.h>

struct Node {
    int data;
    struct Node *next;
};

struct Node *insert_front(struct Node *head, int value) {
    struct Node *node = malloc(sizeof *node);
    if (node == NULL) { printf("Out of memory\n"); return head; }
    node->data = value;
    node->next = head;
    return node;
}

void print_list(const struct Node *head) {
    for (; head != NULL; head = head->next) printf("%d -> ", head->data);
    printf("NULL\n");
}

void free_list(struct Node *head) {
    while (head != NULL) {
        struct Node *next = head->next;
        free(head);
        head = next;
    }
}

int main(void) {
    struct Node *head = NULL;
    head = insert_front(head, 3);
    head = insert_front(head, 2);
    head = insert_front(head, 1);
    print_list(head);
    free_list(head);
    return 0;
}
