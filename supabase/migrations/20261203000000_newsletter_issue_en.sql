-- 뉴스레터 영어판: {title, intro, items: [{headline, summary, why}]} — items는 한국어판과 같은 순서. 없으면 한국어로 보여준다.
ALTER TABLE newsletter_issues ADD COLUMN IF NOT EXISTS en JSONB;
