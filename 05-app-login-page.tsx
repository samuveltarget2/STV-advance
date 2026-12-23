import { signIn } from '../actions';

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return <main><section>
    <h2>Client login</h2>
    <p>{error === 'setup' ? 'Login is not configured yet.' : error ? 'Sign-in failed. Please try again.' : 'Sign in to submit and track your projects.'}</p>
    <form action={signIn}>
      <button name="provider" value="google">Continue with Google</button>
      <button name="provider" value="facebook">Continue with Facebook</button>
    </form>
    <a href="/">Back to home</a>
  </section></main>;
}
