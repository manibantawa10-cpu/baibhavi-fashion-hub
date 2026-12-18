type CategoriesProps = { content: {categoryEyebrow:string;categoryTitle:string}; categories:string[]; browse:(category:string)=>void };

export default function Categories({content,categories,browse}:CategoriesProps){
  return (
      <section className="section" id="categories">
        <div className="section-title">
          <p className="eyebrow">{content.categoryEyebrow}</p>
          <h2>{content.categoryTitle}</h2>
        </div>
        <div className="category-grid">{categories.map((c, i) => <button className="category" key={c} onClick={() => browse(c)}>
          <img src={'/images/' + (['top', 'kurta', 'pants', 'cardigan'][i % 4]) + '.svg'} alt="" />
          <span>{c}</span>
        </button>)}</div>
      </section>
  );
}
