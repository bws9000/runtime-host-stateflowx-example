export default {
  register(context) {
    context.prompt('greeting.hello', ({ name }) => ({
      message: `Hello, ${name}!`,
    }));
  },
};
