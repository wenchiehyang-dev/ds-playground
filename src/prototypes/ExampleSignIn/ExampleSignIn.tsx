import { Button, Card, Checkbox, TextField } from 'ds-playground';
import styles from './ExampleSignIn.module.css';

// Example prototype: shows the pattern for screens built from the design system.
// Components come from 'ds-playground'; the CSS module only does layout, with tokens.
export function ExampleSignIn() {
  return (
    <main className={styles.page} data-density="compact">
      <Card
        title="Sign in"
        footer={<Button>Sign in</Button>}
      >
        <div className={styles.fields}>
          <TextField label="Email" type="email" placeholder="name@example.com" />
          <TextField label="Password" type="password" />
          <Checkbox label="Keep me signed in" />
        </div>
      </Card>
    </main>
  );
}
