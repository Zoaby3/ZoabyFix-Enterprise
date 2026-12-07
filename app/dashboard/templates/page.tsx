export default function StaffTemplatesPage() {
  return (
    <>
      <div className="page-heading"><div><p className="eyebrow">STAFF · STORE</p><h1>Template management</h1></div><button className="primary-button">＋ Add template</button></div>
      <section className="section-toolbar"><button className="filter-button active">All templates</button><button className="filter-button">Published</button><button className="filter-button">Draft</button></section>
      <section className="panel large-empty"><div className="empty-icon">◇</div><h2>No templates published</h2><p>Add login pages, forms, or payment interfaces to the customer catalog.</p></section>
    </>
  );
}
