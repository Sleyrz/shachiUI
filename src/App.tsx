import { useState } from 'react'
import {
  Badge,
  Breadcrumb,
  Button,
  Card,
  Checkbox,
  CheckboxGroup,
  CircleButton,
  DatePicker,
  Dialog,
  EmptyState,
  FormField,
  Icon,
  Pagination,
  Radio,
  RadioGroup,
  Select,
  Spinner,
  Switch,
  Toast,
  Tooltip,
  type BadgeColor,
} from './index'
import './App.css'

type Route = { name: string; meta: string; surface: string; color: BadgeColor }

const routes: Route[][] = [
  [
    { name: 'Bulwary Wiślane', meta: '12 km · 45 min', surface: 'Asfalt', color: 'sea' },
    { name: 'Las Kabacki', meta: '18 km · 1 h 10 min', surface: 'Szuter', color: 'eco' },
    { name: 'Pętla wokół Pola Mokotowskiego', meta: '6 km · 20 min', surface: 'Asfalt', color: 'sea' },
  ],
  [
    { name: 'Kampinos – Truskaw', meta: '34 km · 2 h 15 min', surface: 'Mieszana', color: 'warning' },
    { name: 'Wał Miedzeszyński', meta: '21 km · 1 h 20 min', surface: 'Asfalt', color: 'sea' },
  ],
]

const stations = [
  { value: 'centrum', label: 'Warszawa Centrum', icon: 'map-pin' as const, meta: 'Metro M1 · 2 min' },
  { value: 'powisle', label: 'Powiśle', icon: 'map-pin' as const, meta: 'SKM · 6 min' },
  { value: 'stadion', label: 'Stadion Narodowy', icon: 'map-pin' as const, meta: 'SKM · 9 min' },
]

export default function App() {
  const [page, setPage] = useState(1)
  const [saveOpen, setSaveOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<'saved' | 'deleted' | null>(null)
  const [showRoutes, setShowRoutes] = useState(true)

  const save = () => {
    setSaveOpen(false)
    setSaving(true)
    window.setTimeout(() => {
      setSaving(false)
      setToast('saved')
    }, 800)
  }

  return (
    <div className="playground">
      <header className="playground__header">
        <Breadcrumb
          label="Ścieżka nawigacji"
          items={[
            { label: 'Start', href: '#', icon: 'home-2' },
            { label: 'Konto', href: '#' },
            { label: 'Ustawienia' },
          ]}
        />
        <div className="playground__title">
          <h1>Ustawienia</h1>
          <Badge color="eco" dot>
            Konto aktywne
          </Badge>
          <Tooltip
            label="Pomoc"
            description="Zmiany zapisują się po kliknięciu „Zapisz zmiany”."
            placement="bottom"
            trigger={(props) => (
              <CircleButton
                {...props}
                aria-label="Pomoc"
                variant="ghost"
                color="neutral"
                size="small"
                icon={<Icon name="info-circle" size="medium" />}
              />
            )}
          />
        </div>
      </header>

      <main className="playground__grid">
        <Card
          title="Profil"
          subtitle="Dane widoczne dla znajomych"
          icon="user"
          footer={
            <>
              <Button variant="secondary">Anuluj</Button>
              <Button variant="primary" onClick={() => setSaveOpen(true)} disabled={saving}>
                {saving ? <Spinner size="xs" tone="inverse" label="Zapisywanie" /> : 'Zapisz zmiany'}
              </Button>
            </>
          }
        >
          <div className="playground__stack">
            <FormField label="Imię i nazwisko" defaultValue="Ola Nowak" leadingIcon="user" />
            <FormField
              label="E-mail"
              type="email"
              defaultValue="ola@example"
              status="error"
              message="Wpisz pełny adres, np. ola@example.com"
            />
            <FormField
              control="multiline"
              label="O mnie"
              optional
              optionalLabel="Opcjonalne"
              maxLength={160}
              showCounter
              defaultValue="Jeżdżę głównie w weekendy, najchętniej wzdłuż Wisły."
            />
            <Select
              label="Stacja startowa"
              description="Od niej liczymy czas dojazdu do tras"
              options={stations}
              defaultValue="powisle"
            />
            <DatePicker
              label="Karta miejska ważna do"
              defaultValue={new Date(2027, 2, 31)}
              locale="pl-PL"
              clearLabel="Wyczyść"
              todayLabel="Dziś"
              previousMonthLabel="Poprzedni miesiąc"
              nextMonthLabel="Następny miesiąc"
            />
          </div>
        </Card>

        <div className="playground__column">
          <Card title="Powiadomienia" icon="bell">
            <div className="playground__stack">
              <Switch label="Alerty pogodowe" helperText="Gdy na trasie zapowiadany jest deszcz" defaultChecked />
              <Switch label="Nowe trasy w okolicy" color="eco" />
              <RadioGroup label="Podsumowanie aktywności" defaultValue="weekly" orientation="horizontal">
                <Radio value="daily" label="Codziennie" />
                <Radio value="weekly" label="Co tydzień" />
                <Radio value="never" label="Nigdy" />
              </RadioGroup>
              <CheckboxGroup label="Kanały" defaultValue={['email']}>
                <Checkbox value="email" label="E-mail" />
                <Checkbox value="push" label="Powiadomienia push" />
              </CheckboxGroup>
            </div>
          </Card>

          <Card
            title="Zapisane trasy"
            icon="bike-route"
            label={showRoutes ? `${routes.flat().length}` : undefined}
            collapsible
            defaultExpanded
          >
            {showRoutes ? (
              <>
                <ul className="playground__routes">
                  {routes[page - 1].map((route) => (
                    <li key={route.name}>
                      <div>
                        <strong>{route.name}</strong>
                        <span>{route.meta}</span>
                      </div>
                      <Badge color={route.color} variant="ghost">
                        {route.surface}
                      </Badge>
                    </li>
                  ))}
                </ul>
                <Pagination
                  page={page}
                  pageCount={routes.length}
                  onPageChange={setPage}
                  label="Strony tras"
                  previousLabel="Poprzednia strona"
                  nextLabel="Następna strona"
                  pageLabel={(n) => `Strona ${n}`}
                  mobileLabel={(n, count) => `Strona ${n} z ${count}`}
                />
                <Button variant="ghost" size="small" onClick={() => setShowRoutes(false)}>
                  Pokaż pusty stan
                </Button>
              </>
            ) : (
              <EmptyState
                title="Brak zapisanych tras"
                description="Zapisz trasę na mapie, żeby mieć ją pod ręką."
                icon="map-2"
                actions={
                  <Button variant="primary" onClick={() => setShowRoutes(true)}>
                    Przywróć trasy
                  </Button>
                }
              />
            )}
          </Card>

          <Card title="Strefa zagrożenia" icon="shield">
            <p className="playground__note">Usunięcie konta skasuje wszystkie zapisane trasy.</p>
            <Button variant="danger" withIcon icon={<Icon name="trash" size="medium" />} onClick={() => setDeleteOpen(true)}>
              Usuń konto
            </Button>
          </Card>
        </div>
      </main>

      <Dialog
        open={saveOpen}
        onClose={() => setSaveOpen(false)}
        closeLabel="Zamknij"
        title="Zapisać zmiany?"
        description="Nowe dane profilu zobaczą Twoi znajomi."
        cancelLabel="Anuluj"
        confirmLabel="Zapisz"
        onConfirm={save}
      />

      <Dialog
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        closeLabel="Zamknij"
        tone="danger"
        title="Usunąć konto?"
        description="Tej operacji nie można cofnąć."
        cancelLabel="Anuluj"
        confirmLabel="Usuń konto"
        onConfirm={() => {
          setDeleteOpen(false)
          setToast('deleted')
        }}
      />

      <div className="playground__toasts">
        {toast === 'saved' && (
          <Toast tone="success" title="Zapisano zmiany" onClose={() => setToast(null)} closeLabel="Zamknij" />
        )}
        {toast === 'deleted' && (
          <Toast
            tone="warning"
            title="To tylko playground"
            message="Konto nie zostało usunięte."
            onClose={() => setToast(null)} closeLabel="Zamknij"
          />
        )}
      </div>
    </div>
  )
}
