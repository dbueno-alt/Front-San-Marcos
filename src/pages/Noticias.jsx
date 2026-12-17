import NoticiasDestacadas from "../components/NoticiasDestacadas";

function Noticias() {
  return (
    <main className="container news-page py-5">
      <header className="catalog-page__heading">
        <p className="eyebrow">Información de la clínica</p>
        <h1>Noticias y consejos</h1>
        <p>Revisa novedades y datos sobre los servicios de Veterinaria San Marcos.</p>
      </header>
      <NoticiasDestacadas />
    </main>
  );
}

export default Noticias;
