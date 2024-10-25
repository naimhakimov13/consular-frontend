class CustomSubject {
  constructor() {
    this.observers = [];
  }

  // Method to subscribe to this subject
  subscribe(observer) {
    this.observers.push(observer);
    return {
      unsubscribe: () => {
        this.observers = this.observers.filter((sub) => sub !== observer);
      },
    };
  }

  // Method to emit new values to all subscribers
  next(value) {
    this.observers.forEach((observer) => observer(value));
  }

  // Method to complete the subject, notifying all observers
  complete() {
    this.observers.forEach((observer) => observer('complete'));
    this.observers = []; // Clear observers after completion
  }
}

// Usage example
const subject = new CustomSubject();

// Subscriber 1
const subscription1 = subject.subscribe((value) => {
  console.log('Subscriber 1 received:', value);
});

const subscription12 = subject.subscribe((value) => {
  console.log('Subscriber 2 received:', value);
});
// Emit values
subject.next('Hello');
subject.next('World');
