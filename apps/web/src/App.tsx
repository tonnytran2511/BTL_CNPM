import { useAccountPage } from "./hooks/useAccountPage";
import { useSupportPage } from "./hooks/useSupportPage";
import { AccountPage } from "./pages/AccountPage";
import { SupportPage } from "./pages/SupportPage";
import { HubMapPage } from "./pages/HubMapPage";
import { AboutPage } from "./pages/AboutPage";
import { ServiceMenu } from "./components/ServiceMenu";
import { serviceLinks } from "./models/serviceLinks";
import { t, useLanguage } from "./i18n/language";
import { LanguageSwitch } from "./components/LanguageSwitch";
import { useChargingFailures } from "./hooks/useChargingFailures";
import { ChargingFailurePanel } from "./components/ChargingFailurePanel";
import { useChargingManager } from "./hooks/useChargingManager";
import { ChargingManager } from "./components/ChargingManager";
import { useFoundation } from "./hooks/useFoundation";
import { useSimulation } from "./hooks/useSimulation";
import { useScenarios } from "./hooks/useScenarios";
import { SimulationPage } from "./pages/SimulationPage";
import { useAppPage } from "./hooks/useAppPage";
import { useHubDetail } from "./hooks/useHubDetail";
import { useRental } from "./hooks/useRental";
import { TripPanel } from "./components/TripPanel";
import { ReservationList } from "./components/ReservationList";
import { LoginForm } from "./components/LoginForm";
import { HubDirectory } from "./components/HubDirectory";
import { HubAttentionPanel } from "./components/HubAttentionPanel";
import { HubDetailPanel } from "./components/HubDetailPanel";
import { VehicleSearch } from "./components/VehicleSearch";
import { formatNumber, formatTime } from "./utils/format";
import { useMobility } from "./hooks/useMobility";
import { MobilityPanel } from "./components/MobilityPanel";
import { useHubManagement } from "./hooks/useHubManagement";
import { HubManagementPage } from "./pages/HubManagementPage";
import { useOperations } from "./hooks/useOperations";
import { OperationsPage } from "./pages/OperationsPage";
function AccountRoute({
  onSaved,
  onDeleted,
  onLogout,
}: {
  onSaved: (name: string) => void;
  onDeleted: () => void;
  onLogout: () => void;
}) {
  const account = useAccountPage(onSaved, onDeleted);
  return <AccountPage model={account} onLogout={onLogout} />;
}

function SupportRoute({
  hubs,
  signedIn,
}: {
  hubs: ReturnType<typeof useFoundation>["hubs"];
  signedIn: boolean;
}) {
  const support = useSupportPage();
  return <SupportPage model={support} hubs={hubs} signedIn={signedIn} />;
}

export function App() {
  const language = useLanguage();
  const model = useFoundation();
  const chargingFailures = useChargingFailures(
    model.user,
    model.refresh,
    model.updatedAt,
  );
  const simulation = useSimulation(model.user);
  const scenarios = useScenarios(model.user);
  const page = useAppPage(model.user?.role);
  const hubManagement = useHubManagement(
    model.user,
    model.user?.role === "operator" && page === "hub-management",
    model.sessionExpired,
    model.accessRevoked,
  );
  const operations = useOperations(
    model.user,
    model.user?.role === "operator" && page === "operations",
    model.config?.pollIntervalMs ?? 0,
    model.sessionExpired,
    model.accessRevoked,
  );
  const hub = useHubDetail(
    model.user?.id,
    model.updatedAt,
    model.sessionExpired,
  );
  const mobility = useMobility(model.user, model.refresh, model.updatedAt);
  const chargingManager = useChargingManager(
    model.user,
    model.refresh,
    model.updatedAt,
  );
  const {
    vehicles,
    reservations,
    trips,
    tripTarget,
    reserve,
    cancel,
    pickup,
    giveBack,
    busyId,
  } = useRental(model.user?.id, model.updatedAt, model.refresh);
  const rentalHub = model.hubs.find(
    (item) => item.id === vehicles.filter.hubId,
  );
  if (model.booting)
    return (
      <main className="center-state" role="status">
        {t("Đang kết nối mạng lưới…")}
      </main>
    );
  if (!model.config)
    return (
      <main className="center-state">
        <LanguageSwitch language={language} />
        <h1>{t("Chưa thể kết nối")}</h1>
        <p role="alert">{t(model.error)}</p>
        <button className="primary" onClick={model.retry}>
          {t("Thử lại")}
        </button>
      </main>
    );
  if (!model.user && (page === "support" || page === "about"))
    return (
      <div className="app-shell">
        <header className="topbar">
          <a className="brand" href="#/">
            Smart E-Mobility Hub
          </a>
          <LanguageSwitch language={language} />
        </header>
        <main id="main" tabIndex={-1}>
          {page === "support" ? (
            <SupportRoute hubs={[]} signedIn={false} />
          ) : (
            <AboutPage />
          )}
        </main>
      </div>
    );
  if (!model.user)
    return (
      <LoginForm
        language={language}
        appName={model.config.appName}
        email={model.email}
        password={model.password}
        busy={model.busy}
        error={model.error}
        onEmail={model.setEmail}
        onPassword={model.setPassword}
        onSubmit={model.login}
      />
    );
  return (
    <div
      className={page === "home" ? "app-shell app-shell--home" : "app-shell"}
    >
      <header className="topbar">
        <a className="brand" href="#/">
          <span className="brand-mark" aria-hidden="true">
            ↗
          </span>
          <span>
            {model.config.appName}
            <small>{t("ĐHQG–HCM · MOBILITY NETWORK")}</small>
          </span>
        </a>
        <div className="account">
          <LanguageSwitch language={language} />
          <span>
            <strong>{model.user.name}</strong>
            <small>{model.role}</small>
          </span>
          <button
            className="secondary"
            disabled={model.busy}
            onClick={model.logout}
          >
            {t("Đăng xuất")}
          </button>
        </div>
      </header>
      <nav className="page-nav" aria-label={t("Điều hướng chính")}>
        <a href="#/" aria-current={page === "home" ? "page" : undefined}>
          {t("Trang chủ")}
        </a>
        {page !== "home" &&
          serviceLinks.map((item) => (
            <a
              key={item.page}
              href={item.href}
              aria-current={page === item.page ? "page" : undefined}
            >
              {t(item.title)}
            </a>
          ))}
        {model.user.role === "operator" && (
          <>
            <a
              href="#/simulation"
              aria-current={page === "simulation" ? "page" : undefined}
            >
              {t("Mô phỏng")}
            </a>
            <a
              href="#/hubs/manage"
              aria-current={page === "hub-management" ? "page" : undefined}
            >
              {t("Quản lý Hub")}
            </a>
            <a
              href="#/operations"
              aria-current={page === "operations" ? "page" : undefined}
            >
              {t("Vận hành")}
            </a>
          </>
        )}
      </nav>
      <main id="main" tabIndex={-1}>
        {page === "register" || page === "parking" ? (
          <MobilityPanel
            key={page}
            model={mobility}
            hubs={model.hubs}
            mode={page}
          />
        ) : page === "account" ? (
          <AccountRoute
            key={model.user.id}
            onSaved={model.updateDisplayName}
            onDeleted={model.resetSession}
            onLogout={model.logout}
          />
        ) : page === "support" ? (
          <SupportRoute hubs={model.hubs} signedIn />
        ) : page === "about" ? (
          <AboutPage />
        ) : page === "map" ? (
          <>
            <HubMapPage
              hubs={model.hubs}
              selectedId={hub.selectedId}
              onSelect={hub.open}
              loading={!model.updatedAt && !model.error}
              error={model.error}
            />
            {hub.selectedId && (
              <HubDetailPanel
                detail={hub.detail}
                loading={hub.loading}
                error={hub.error}
                onClose={hub.close}
                onRetry={hub.retry}
              />
            )}
          </>
        ) : page === "hub-management" ? (
          <HubManagementPage model={hubManagement} />
        ) : page === "operations" ? (
          <OperationsPage model={operations} />
        ) : page === "simulation" ? (
          <SimulationPage
            scenarios={scenarios}
            model={simulation}
            hubs={model.hubs}
            error={model.error}
            loading={!model.updatedAt && !model.error}
            onRefresh={model.refresh}
          />
        ) : (
          <>
            <ServiceMenu />
            <section className="section-heading overview-heading">
              <h2>{t(model.heading)}</h2>
              <div className="refresh-meta">
                <span>
                  {model.updatedAt
                    ? `${t("Cập nhật ")}${formatTime(model.updatedAt)}`
                    : t("Đang tải dữ liệu")}
                </span>
                <button
                  className="secondary"
                  onClick={model.refresh}
                  disabled={model.refreshing}
                >
                  {model.refreshing ? t("Đang cập nhật…") : t("Làm mới ↻")}
                </button>
              </div>
            </section>
            {model.error && (
              <p className="notice error" role="alert">
                {t(model.error)}
                {model.updatedAt &&
                  t(" Dữ liệu hiển thị là lần cập nhật thành công gần nhất.")}
              </p>
            )}
            <section className="stat-grid" aria-label={t("Chỉ số mạng lưới")}>
              {model.stats.map((stat) => (
                <article className="stat-card" key={stat.label}>
                  <p>{stat.label}</p>
                  <strong>
                    {model.updatedAt ? formatNumber(stat.value) : "—"}
                  </strong>
                  <small>{stat.hint}</small>
                </article>
              ))}
            </section>
            <HubAttentionPanel
              items={model.hubsNeedingAttention}
              onOpen={hub.open}
            />
            <HubDirectory
              hubs={model.hubs}
              loaded={Boolean(model.updatedAt)}
              loading={!model.updatedAt && !model.error}
              onOpen={hub.open}
              rentalHubId={vehicles.filter.hubId}
              onSelectRental={vehicles.setHubId}
            >
              {rentalHub && (
                <VehicleSearch
                  hub={rentalHub}
                  filter={vehicles.filter}
                  result={vehicles.result}
                  loading={vehicles.loading}
                  error={vehicles.error}
                  onType={vehicles.setType}
                  onMinBattery={vehicles.setMinBattery}
                  onReset={vehicles.reset}
                  onReserve={reserve}
                  busyId={busyId}
                  reserveError={reservations.reserveError}
                />
              )}
            </HubDirectory>
            <MobilityPanel model={mobility} hubs={model.hubs} />
            {model.user.role === "operator" && (
              <ChargingManager model={chargingManager} hubs={model.hubs} />
            )}
            {model.user.role === "operator" && (
              <ChargingFailurePanel model={chargingFailures} />
            )}
            <ReservationList
              active={reservations.active}
              history={reservations.history}
              loaded={reservations.loaded}
              loading={reservations.loading}
              error={reservations.error}
              cancelError={reservations.cancelError}
              pickupError={trips.pickupError}
              busyId={busyId}
              now={reservations.now}
              onCancel={cancel}
              onPickup={pickup}
            />
            <TripPanel
              hubs={model.hubs}
              active={trips.active}
              history={trips.history}
              loaded={trips.loaded}
              loading={trips.loading}
              error={trips.error}
              returnError={trips.returnError}
              suggestions={trips.suggestions}
              suggestionTripId={trips.suggestionTripId}
              busyId={busyId}
              onReturn={giveBack}
              targets={tripTarget.targets}
              onTarget={tripTarget.select}
            />
            {hub.selectedId && (
              <HubDetailPanel
                detail={hub.detail}
                loading={hub.loading}
                error={hub.error}
                onClose={hub.close}
                onRetry={hub.retry}
              />
            )}
          </>
        )}
        <footer className="page-footer">
          <span>{model.config.appName}</span>
          <span>{t("Di chuyển thuận tiện. Kết nối khu đô thị.")}</span>
        </footer>
      </main>
    </div>
  );
}
