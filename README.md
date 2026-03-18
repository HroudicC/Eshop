# Jersey4You

## Základní informace

- **Název práce:** Jersey4You – webový e-shop s fotbalovými dresy
- **Autor:** Filip Josef Hrouda
- **Studijní obor:** IT
- **Třída:** C3a
- **Typ projektu:** webová aplikace (front-end e-shop)

---

## Anotace

Jersey4You je školní projekt zaměřený na návrh a realizaci front-endového e-shopu pro prodej fotbalových dresů. Cílem práce bylo vytvořit funkční, přehledné a uživatelsky přívětivé webové rozhraní, ve kterém může uživatel procházet produkty, filtrovat nabídku, zobrazit detail produktu, upravit personalizaci dresu, vložit zboží do košíku a dokončit objednávku.

---

## Úvod

Tento projekt vznikl jako školní práce zaměřená na vytvoření funkční webové aplikace na libovolné téma. Zvoleným tématem je internetový obchod s fotbalovými dresy, protože jde o oblast, na které je možné dobře demonstrovat běžné principy moderního webového vývoje, práci s uživatelským rozhraním a návrh logiky e-shopu.

Cílem práce nebylo vytvořit plně produkční systém napojený na reálnou databázi nebo platební bránu, ale navrhnout a implementovat kvalitní front-endový prototyp, který bude působit jako reálný e-shop a zároveň jasně předvede klíčové části aplikace. Projekt proto obsahuje kompletní uživatelský průchod od prohlížení produktů až po vytvoření objednávky a zobrazení historie objednávek v uživatelském profilu.

Při návrhu byl kladen důraz především na přehlednost rozhraní, jednoduchou navigaci, uživatelskou přívětivost a logickou strukturu jednotlivých stránek. Součástí práce bylo také průběžné vylepšování uživatelského rozhraní, optimalizace uživatelského zážitku a doplnění funkcionalit potřebných pro simulaci reálného nákupního procesu.

---

## Cíl projektu

Cílem projektu bylo vytvořit funkční a přehledný e-shop, ve kterém uživatel dokáže:

- procházet nabídku dresů
- vyhledávat a filtrovat produkty
- zobrazit detail produktu
- zvolit velikost a personalizaci
- přidat produkt do košíku
- vyplnit objednávkové údaje
- dokončit objednávku
- zobrazit historii objednávek

---

## Funkce projektu

Projekt obsahuje:

- domovskou stránku s doporučenými produkty
- katalog dresů s vyhledáváním a filtrováním
- detail produktu s výběrem velikosti a personalizací
- dynamický košík
- objednávkový formulář (checkout)
- předvyplňování uživatelských údajů
- potvrzení objednávky
- uživatelský profil
- historii objednávek uloženou v prohlížeči

---

## Ekonomická rozvaha

Na trhu existuje velké množství sportovních e-shopů, například oficiální klubové obchody, značky jako Nike nebo Adidas a velké online marketplace platformy. Tyto služby nabízejí široký sortiment, pokročilou logistiku a napojení na skladové systémy a platební brány.

Navržené řešení je oproti nim jednodušší a menší, jeho hlavní přínos však spočívá v přehlednosti, jednoduchém ovládání a možnosti personalizace produktů v rámci jedné aplikace. Projekt slouží především jako demonstrační ukázka a základ pro případné další rozšíření.

Z hlediska propagace by bylo možné projekt prezentovat například prostřednictvím sociálních sítí, zaměřením na fotbalovou komunitu nebo formou krátkých videí.

---

## Vývoj a použité technologie

Projekt je vytvořen pomocí následujících technologií:

- HTML
- CSS
- JavaScript
- LocalStorage a SessionStorage

### Struktura projektu

- `html/` – jednotlivé stránky aplikace
- `css/` – styly
- `script/` – logika aplikace
- `ProductPhotos/` – obrázky produktů

### Princip fungování

Aplikace funguje jako statický front-end bez backendu:

- produkty jsou definovány v JavaScriptu
- košík, profil a objednávky se ukládají do LocalStorage

### Průběh vývoje

1. návrh struktury aplikace
2. vytvoření HTML layoutu
3. stylování pomocí CSS
4. implementace logiky v JavaScriptu
5. přidání práce s LocalStorage
6. testování a ladění

---

## Testování

Testování probíhalo ručně v prohlížeči pomocí testovacích scénářů.

### Testovací scénář 1 – filtrování produktů
- Výsledek: funkční filtrování produktů

### Testovací scénář 2 – detail a personalizace
- Výsledek: hodnoty se správně ukládají

### Testovací scénář 3 – košík
- Výsledek: množství i cena se správně aktualizují

### Testovací scénář 4 – objednávka
- Výsledek: objednávka se uloží a zobrazí potvrzení

### Testovací scénář 5 – spuštění aplikace
- Výsledek: aplikace běží bez chyb a záseků

---

## Spuštění a nasazení

Projekt nevyžaduje instalaci.

### Postup spuštění
1. otevřít složku projektu
2. spustit soubor `html/index.html`

### Požadavky
- webový prohlížeč

---

## Odkazy

- GitHub: https://github.com/HroudicC/Eshop.git

---

## Licence

Projekt je vytvořen pro studijní účely a slouží jako demonstrační aplikace.

---

## Závěr

Cílem projektu bylo vytvořit funkční front-endový e-shop simulující reálný nákupní proces. Aplikace obsahuje všechny klíčové části e-shopu a umožňuje kompletní průchod od výběru produktu až po vytvoření objednávky.

Projekt mi přinesl praktické zkušenosti s tvorbou webových aplikací, zejména s využitím HTML, CSS a JavaScriptu a s návrhem uživatelského rozhraní. Do budoucna by bylo vhodné projekt rozšířit o backend a databázi.
