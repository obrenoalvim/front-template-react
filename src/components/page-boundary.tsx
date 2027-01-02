import { Component, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from './ui/button';

function PageError() {
  const { t } = useTranslation();
  return (
    <div role="alert" className="mx-auto flex max-w-sm flex-col gap-3 p-6">
      <p className="text-destructive text-sm">{t('error_generic')}</p>
      <Button onClick={() => window.location.reload()}>{t('retry')}</Button>
    </div>
  );
}

type Props = { path: string; children: ReactNode };

export class PageBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(previous: Props) {
    if (this.state.failed && previous.path !== this.props.path) this.setState({ failed: false });
  }

  render() {
    return this.state.failed ? <PageError /> : this.props.children;
  }
}
