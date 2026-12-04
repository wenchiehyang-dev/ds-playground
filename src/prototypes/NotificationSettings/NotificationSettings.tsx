import { Button, Card, Checkbox, Tabs, TextField } from 'ds-playground';
import styles from './NotificationSettings.module.css';

// Notification settings for a finance app: price alert channels and a threshold.
function PriceAlerts() {
  return (
    <Card
      title="Price alerts"
      footer={
        <>
          <Button variant="secondary">Cancel</Button>
          <Button>Save</Button>
        </>
      }
    >
      <div className={styles.fields}>
        <div className={styles.channels}>
          <Checkbox label="Email" defaultChecked />
          <Checkbox label="Push notifications" defaultChecked />
          <Checkbox label="Weekly digest" />
        </div>
        <TextField
          label="Alert threshold (%)"
          type="number"
          inputMode="decimal"
          min={0}
          step={0.5}
          defaultValue="5"
          helperText="Alert me when a price moves by at least this much in a day."
        />
      </div>
    </Card>
  );
}

export function NotificationSettings() {
  return (
    <main className={styles.page} data-density="compact">
      <div className={styles.content}>
        <Tabs
          aria-label="Notification settings"
          defaultValue="alerts"
          items={[
            { value: 'alerts', label: 'Alerts', content: <PriceAlerts /> },
            {
              value: 'account',
              label: 'Account',
              content: <Card title="Account">Account notification settings go here.</Card>,
            },
          ]}
        />
      </div>
    </main>
  );
}
