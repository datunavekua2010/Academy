import {ADDITIONAL_LESSONS,GRADE7_COMPLETION_LESSONS} from './additionalLessonPlan';
import type { GradeCatalog } from './types';

/**
 * The approved lesson hierarchy: Grade → Topic → Unit → Lesson.
 *
 * Generated from the academy's LESSONS documents (one per grade, 550 lessons).
 * Titles are copied verbatim; they are the only thing this file contains —
 * lesson *content* lives in `content/` and is attached by lesson id.
 * Selected Grade 1 and Grade 2 entries were replaced on explicit owner request.
 */
export const LESSON_CATALOG: GradeCatalog[] = [
  {
    grade: 1,
    label: "GRADE 1 — FOUNDATION MATHEMATICS",
    topics: [
      {
        number: 1,
        title: "რიცხვები და დათვლა",
        units: [
          {
            number: 2,
            title: "რიცხვები 20-მდე",
            lessons: [
              "რიცხვები 1-დან 10-მდე",
              "რიცხვები 11-დან 20-მდე და ათეული",
              "რიგობითი რიცხვები, წინ და შემდეგ",
              "უდიდესი, უმცირესი და რიცხვითი ღერძი",
              "ლუწი და კენტი რიცხვები",
              "გამეორება: რიცხვები 20-მდე",
            ],
          },
        ],
      },
      {
        number: 9,
        title: "მდებარეობა და შედარება",
        units: [{
          number: 1,
          title: "მდებარეობა და საგნების შედარება",
          lessons: [
            "მოგესალმები! მარცხენა, შუა, მარჯვენა",
            "მდებარეობა და დათვლა სურათიდან",
            "გრძელი, მოკლე, მაღალი, დაბალი",
            "მძიმე, მსუბუქი, განიერი, ვიწრო, ყველა და რამდენიმე",
          ],
        }],
      },
      {
        number: 10,
        title: "დათვლა",
        units: [{
          number: 11,
          title: "დათვლა: საგნები და მიმდევრობა",
          lessons: ["საგნების დათვლა, წინ და უკან თვლა", "თვლა 100-მდე და ათეულებით", "შექმენი რიცხვი: აირჩიე და დაითვალე"],
        }],
      },
      {
        number: 11,
        title: "რიცხვები 100-მდე",
        units: [{
          number: 12,
          title: "რიცხვები 100-მდე",
          lessons: ["ასეულის ცხრილი, ათეულები და ერთეულები", "რიცხვები სიტყვებით და რიცხვითი ღერძი", "მეზობლები და რომაული ციფრები", "ლუწი, კენტი, ციფრები და ასოები", "გამეორება: რიცხვები 100-მდე"],
        }],
      },
      {
        number: 12,
        title: "შედარება და დალაგება",
        units: [{
          number: 13,
          title: "რიცხვების შედარება და შეფასება",
          lessons: ["მეტი, ნაკლები, ტოლი — შედარება 10-მდე", "შედარება 100-მდე და შეფასება ათეულამდე", "რიცხვების დალაგება ზრდით და კლებით", "რამდენით მეტი? ტოლი და შერეული რაოდენობები", "გამეორება: შედარება და დალაგება"],
        }],
      },
      {
        number: 13,
        title: "შეკრება",
        units: [
          { number: 14, title: "შეკრების საფუძვლები", lessons: ["შეკრების მნიშვნელობა და სურათები 10-მდე", "შეკრების ტექსტური ამოცანები და რიცხვითი ღერძი", "ნაწილები, მთელი და ხუთის წყვილები", "ათის წყვილები და ათამდე შევსება", "ნულის მიმატება, გაორმაგება და ჯამები 20-მდე"] },
          { number: 15, title: "შეკრება: გაგრძელება და გამეორება", lessons: ["უცნობი შესაკრები და ტოლობის შემოწმება", "რიცხვის მიღების გზები და რამდენიმე შესაკრები", "შეკრების ცხრილი და შესაკრებების არჩევა", "გამეორება: შეკრება"] },
        ],
      },
      { number: 14, title: "გამოკლება", units: [{ number: 16, title: "გამოკლების საფუძვლები", lessons: ["გამოკლების მნიშვნელობა და სურათები", "ტექსტური ამოცანები და რიცხვითი ღერძი", "ნული, განახევრება და სხვაობები 20-მდე", "უცნობი რიცხვი და ტოლობის შემოწმება", "გამოკლების გზები და რამდენით ნაკლები", "გამოკლების ცხრილი და წევრები"] }] },
      { number: 15, title: "ათეულები და ორნიშნა რიცხვები", units: [{ number: 17, title: "მოქმედებები 100-მდე", lessons: ["ათეულების შეკრება და გამოკლება", "ორნიშნა პლუს ერთნიშნა", "ორნიშნა მინუს ერთნიშნა", "ათეულები 100-მდე და შედარება 10-თან", "ათეულები 100-მდე და შედარება 10-თან"] }] },
      { number: 16, title: "შერეული ამოცანები", units: [{ number: 18, title: "შერეული ამოცანები", lessons: ["შეკრებისა და გამოკლების თვისებები და მოქმედების არჩევა", "შეკრება და გამოკლება 20-მდე — ორი ნაბიჯი", "მართალი ტოლობები, ჯამი და სხვაობა", "ჯამებისა და სხვაობების შედარება და თავსატეხები"] }] },
      { number: 17, title: "რაოდენობის მოდელები", units: [{ number: 19, title: "ათეულები და ერთეულები", lessons: ["რაოდენობის მოდელები — ათეულები და ერთეულები", "ათეულიდან ერთეულებამდე და საჭირო რაოდენობა"] }] },
      { number: 18, title: "კანონზომიერებები", units: [{ number: 20, title: "კანონზომიერებები და მიმდევრობები", lessons: ["გამეორებადი და მზარდი კანონზომიერება", "წესის აღწერა და რიცხვითი მიმდევრობა"] }] },
      { number: 19, title: "გეომეტრია", units: [{ number: 21, title: "ფორმები", lessons: ["ბრტყელი და მოცულობითი ფორმები", "გვერდები, კუთხეები, ღია და დახურული ფორმები", "მსგავსი ფორმები და ფორმები ყოველდღიურ ცხოვრებაში", "სიმეტრია და გეომეტრიის გამეორება"] }] },
      { number: 20, title: "დრო", units: [{ number: 22, title: "დრო და კალენდარი", lessons: ["საათის კითხვა", "დღეები, თვეები და სეზონები", "დროის ამოცანები და სხვა დროის პოვნა"] }] },
      { number: 21, title: "ფული", units: [{ number: 23, title: "მონეტები", lessons: ["მონეტები და ტოლღირებული მონეტები", "ყველაზე ცოტა მონეტა და საკმარისი თანხა"] }] },
      { number: 22, title: "ტოლი ნაწილები", units: [{ number: 25, title: "განაწილება და ტოლი ნაწილები", lessons: ["თანაბარი განაწილება და ტოლი ნაწილები"] }] },
      { number: 23, title: "ლოგიკური აზროვნება", units: [{ number: 24, title: "ლოგიკური ამოცანები", lessons: ["ფერები და გამორიცხვა", "სასწორი და ჩაფიქრებული რიცხვი"] }] },
      {
        number: 2,
        title: "შეკრება და გამოკლება",
        units: [
          {
            number: 3,
            title: 'ნაწილები და მთელი',
            lessons: ['უცნობი ნაწილი და მთელი'],
          },
          {
            number: 4,
            title: 'ზეპირი მოქმედებები',
            lessons: ['შეკრება და გამოკლება რიცხვით ღერძზე'],
          },
        ],
      },
      {
        number: 4,
        title: "ტოლი ნაწილები",
        units: [
          {
            number: 5,
            title: 'ტოლი ნაწილები',
            lessons: ['მთელი, ნახევარი და მეოთხედი'],
          },
        ],
      },
      {
        number: 5,
        title: "გაზომვა და დრო",
        units: [
          {
            number: 6,
            title: 'სიგრძის გაზომვა',
            lessons: ['შედარება, სანტიმეტრი და მეტრი'],
          },
          {
            number: 7,
            title: 'საათი',
            lessons: ['სრული საათი და ნახევარი'],
          },
        ],
      },
      {
        number: 6,
        title: "გეომეტრია",
        units: [
          {
            number: 8,
            title: 'ბრტყელი ფორმები',
            lessons: ['ფორმები, გვერდები და კუთხეები'],
          },
        ],
      },
      {
        number: 7,
        title: "ტოლობები",
        units: [
          {
            number: 9,
            title: 'ტოლობა',
            lessons: ['სასწორი და ტოლობები'],
          },
        ],
      },
      {
        number: 8,
        title: "დაჯგუფება და მონაცემები",
        units: [
          {
            number: 10,
            title: "დაჯგუფება და სურათებიანი ცხრილები",
            lessons: ['საგნების დაჯგუფება და გადაკვეთა','სურათებიანი ცხრილები და შედარება'],
          },
        ],
      },
    ],
  },
  {
    grade: 2,
    label: "GRADE 2 — FOUNDATION MATHEMATICS",
    topics: [
      {
        number: 1,
        title: "რიცხვები და დათვლა",
        units: [
          {
            number: 1,
            title: "რიცხვები 100-მდე",
            lessons: [
              "ასეულის ცხრილი და რიცხვები სიტყვებით",
              "რიგობითი რიცხვები, ათეულები და ერთეულები",
              "წინ, შემდეგ და რიცხვითი ღერძი 100-მდე",
              "უდიდესი, უმცირესი და რომაული ციფრები",
              'სამნიშნა რიცხვის შედგენა და დაშლა',
            ],
          },
          {
            number: 2,
            title: "დათვლა და მიმდევრობები",
            lessons: [
              "ლუწი და კენტი, საგნების და ნაბიჯებით თვლა",
              "დათვლა ცხრილებით და რიცხვითი მიმდევრობები",
              "გადაადგილება რიცხვით ღერძზე და ლუწი-კენტის დახარისხება",
              'ასეულებით თვლა',
              'რიცხვითი წესები და გამოტოვებული წევრები',
            ],
          },
        ],
      },
      {
        number: 2,
        title: "შეკრება და გამოკლება",
        units: [
          {
            number: 3,
            title: "მოქმედებები ერთნიშნა რიცხვებზე",
            lessons: [
              "ერთნიშნა რიცხვები, გაორმაგება და განახევრება",
              "შეკრება და გამოკლება 20-მდე",
              "ნული, გამოტოვებული რიცხვები და ტოლობები",
              "სამი ან მეტი ერთნიშნა რიცხვის შეკრება",
              'შეკრებისა და გამოკლების ტექსტური ამოცანები',
            ],
          },
          { number: 4, title: "ორნიშნა რიცხვების შეკრება", lessons: ["ათეულების და ორნიშნა რიცხვების შეკრება", "შეკრების ცხრილი, დაშლა და ამოცანები", "გამოტოვებული შესაკრები და ჯამების შედარება", "რამდენიმე შესაკრები და გამოტოვებული ციფრები", "შეკრების ცხრილის შევსება და სამნიშნა ჯამები"] },
          { number: 5, title: "ორნიშნა რიცხვების გამოკლება", lessons: ["ათეულების და ორნიშნა რიცხვების გამოკლება", "გამოკლება სურათებით და ცხრილი", "სიტყვიერი ამოცანები, გზები და სხვაობების შედარება", "გამოკლების ცხრილის შევსება და სამნიშნა რიცხვები", 'გამოკლება ათეულის დაშლით'] },
        ],
      },
      {
        number: 3,
        title: "შედარება და დალაგება",
        units: [
          { number: 6, title: 'შედარება და დალაგება', lessons: ['შედარება, უდიდესი და უმცირესი 100-მდე', 'ათეულების, ერთეულებისა და გამოსახულებების შედარება', 'შედარება და დალაგება 1000-მდე', 'დალაგებისა და შედარების თამაშები', 'სამნიშნა რიცხვების შედარება და დალაგება'] },
        ],
      },
      {
        number: 4,
        title: "რაოდენობის მოდელები",
        units: [
          { number: 7, title: 'რაოდენობის მოდელები', lessons: ['რიცხვები და რაოდენობის მოდელები', 'დაჯგუფება და შეკრება მოდელებით', 'შედარებისა და მოდელების გამეორება', 'ათეულებისა და ერთეულების მოდელები', 'ათეულებად დაჯგუფება და მოდელებით შეკრება'] },
        ],
      },
      {
        number: 5,
        title: "ამოცანები და დამრგვალება",
        units: [
          { number: 8, title: 'მრავალსაფეხურიანი ამოცანები', lessons: ['გათანაბრება, ხერხები და ტოლობები', 'მოქმედებები, ცხრილის წესები და ნიშნები', 'გამოსახულებები და ამოცანები', 'მანძილი, ფრჩხილები და დახარისხება', 'მრავალსაფეხურიანი ამოცანების გამეორება'] },
          { number: 9, title: 'დამრგვალება', lessons: ['დამრგვალება 5-მდე, 10-მდე და 20-მდე', 'ჯამებისა და სხვაობების დამრგვალება', 'უახლოესი ხუთეული', 'უახლოესი ათეული და ოცეული', 'ჯამისა და სხვაობის დამრგვალება'] },
        ],
      },
      {
        number: 6,
        title: "მონაცემები და ალბათობა",
        units: [
          { number: 10, title: 'მონაცემები და ალბათობა', lessons: ['ცხრილები, აღრიცხვის ნიშნები და მონაცემების შეგროვება', 'პიქტოგრამა, სვეტოვანი და წერტილოვანი დიაგრამა', 'შესაძლებლობა და მოსალოდნელი მოვლენები', 'პიქტოგრამები და სვეტოვანი დიაგრამები', 'შესაძლებელი მოვლენები და შანსები'] },
        ],
      },
      {
        number: 7,
        title: "გაზომვა და გეომეტრია",
        units: [
          { number: 11, title: 'გაზომვა და გეომეტრია', lessons: ['სიგრძისა და წონის ერთეულები', 'თერმომეტრი და ბრტყელი და სივრცული ფიგურები', 'პერიმეტრი, გვერდები და კუთხეები', 'ფიგურების დაჯგუფება, შიგნით და გარეთ', 'ტოლი ფიგურები და სიმეტრია'] },
        ],
      },
      {
        number: 8,
        title: "ფული",
        units: [
          { number: 12, title: 'ფული', lessons: ['მონეტები, ღირებულება და უმცირესი რაოდენობა', 'ტოლღირებული თანხები და შეკრება', 'გამოკლება, შედარება და საკმარისი თანხა', '1 ლარის შედგენა და თანხის შეფასება', 'ფული და ხურდა'] },
        ],
      },
      { number: 9, title: 'დრო', units: [
        { number: 13, title: 'საათი და კალენდარი', lessons: ['საათის კითხვა და დაყენება','კვირის დღეები, თვეები და სეზონები','კალენდარი და დროის შედარება','ხანგრძლივობა და დროის ერთეულები','გასული დრო და დროის ერთეულები'] },
      ] },
      { number: 10, title: 'კანონზომიერება და ლოგიკა', units: [
        { number: 14, title: 'კანონზომიერება და ლოგიკური ამოცანები', lessons: ['გამეორებადი და მზარდი კანონზომიერება','რიცხვითი სამკუთხედები და კოდები','ასაკი, გამორიცხვა და ფერები','სასწორი და ჩაფიქრებული რიცხვი','პირობები და მთელის ნაწილები'] },
      ] },
      { number: 11, title: 'წილადები', units: [
        { number: 15, title: 'ტოლი ნაწილები', lessons: ['ნახევარი, მესამედი და მეოთხედი','ნახევარი და მეოთხედი'] },
      ] },
    ],
  },
  {
    grade: 3,
    label: "GRADE 3 — FOUNDATION MATHEMATICS",
    topics: [
      { number: 1, title: 'რიცხვები და შედარება', units: [
        { number: 1, title: 'რიცხვები 1000-მდე', lessons: ['ლუწი და კენტი რიცხვები, რიცხვები სიტყვებით','თანრიგები, შედარება და დალაგება','უდიდესი და უმცირესი, ჯამებისა და სხვაობების შედარება','რომაული ციფრები და ასეულის ცხრილი'] },
      ] },
      { number: 2, title: 'მიმდევრობები და მოქმედებები', units: [
        { number: 2, title: 'მიმდევრობები და რაოდენობები', lessons: ['რიცხვებზე მოქმედებები და მიმდევრული რიცხვები','საშუალო არითმეტიკული, ლუწი და კენტი რაოდენობები','რიცხვების დახარისხება და შედარება'] },
        { number: 3, title: 'მრავალნიშნა რიცხვების შეკრება და გამოკლება', lessons: ['ასეულებისა და ათასეულების შეკრება და გამოკლება','სამნიშნა რიცხვები გადაჯგუფებით და გადაჯგუფების გარეშე','ოთხნიშნა რიცხვების შეკრება და გამოკლება სვეტად','ცხრილები და ტოლობები','ტექსტური ამოცანები','უცნობი შესაკრები, საკლები და მაკლები','მრავალნიშნა რიცხვების ტექსტური ამოცანები','უცნობი შესაკრები, საკლები და მაკლები — ამოცანები'] },
      ] },
      {
        number: 3,
        title: "Multiplication and Division",
        units: [
          { number: 4, title: 'გამრავლება', lessons: ['გამრავლება 0-დან 5-მდე','გამრავლება 6-დან 10-მდე და სრული ცხრილი','უცნობი მამრავლი და მრგვალ რიცხვებზე გამრავლება','ნამრავლები და მართკუთხა მოდელები','განმეორებითი შეკრება და ტოლი მამრავლები','ათეულებზე და ასეულებზე გამრავლება და ცხრილი'] },
          { number: 5, title: 'გაყოფა', lessons: ['გაყოფის ფაქტები და თანაბარი განაწილება','მრგვალი რიცხვების გაყოფა და უცნობი წევრები','გაყოფის ცხრილი და ტექსტური ამოცანები'] },
        ],
      },
      {
        number: 4,
        title: "რაოდენობა და მრავალმოქმედებიანი ამოცანები",
        units: [
          { number: 6, title: 'რაოდენობის განსაზღვრა და შედარება', lessons: ['თანრიგები და შესაბამისი რიცხვები','გამრავლება ნიმუშით და ჯამების შედარება','რაოდენობების გათანაბრება და ანალიზი'] },
          { number: 7, title: 'მრავალმოქმედებიანი გამოსახულებები', lessons: ['მოქმედების წევრები, ბიჯები და ფრჩხილები','ჯამების, ნამრავლების, სხვაობებისა და განაყოფების შედარება','ჯერადი შედარება და მანძილი','მოქმედებებისა და შედეგების დახარისხება'] },
        ],
      },
      {
        number: 5,
        title: "განტოლებები",
        units: [
          { number: 8, title: 'განტოლებები', lessons: ['უცნობი შესაკრები და მაკლები','უცნობი მამრავლი, გასაყოფი და გამყოფი'] },
        ],
      },
      {
        number: 6,
        title: "დამრგვალება, მონაცემები და გეომეტრია",
        units: [
          { number: 9, title: 'დამრგვალება და მიახლოება', lessons: ['დამრგვალება ათეულებამდე, ასეულებამდე და ათასეულებამდე','დამრგვალების ტექსტური ამოცანები და მიახლოებითი ანგარიში'] },
          { number: 12, title: 'მონაცემები და დიაგრამები', lessons: ['მონაცემების შეგროვება, დაჯგუფება და შერჩევა','დიაგრამები, პიქტოგრამები და წერტილები','ზედმეტი მონაცემები, ვენის დიაგრამა და ცხრილები','აუცილებელი, შესაძლებელი და შეუძლებელი მოვლენები','კომბინაციები და ალბათობის ცვლილება'] },
          { number: 10, title: 'გაზომვა და გეომეტრია', lessons: ['თერმომეტრი და საზომი ერთეულების გარდაქმნა','სახაზავი, ბრტყელი და სივრცული ფიგურები','სამკუთხედები, ოთხკუთხედები, გვერდები და წვეროები','პერიმეტრი და კუთხეები','წრფე, სხივი, მონაკვეთი და მრავალკუთხედები'] },
        ],
      },
      {
        number: 7,
        title: "ფული",
        units: [
          { number: 11, title: 'ფული', lessons: ['თეთრი, ლარი და თანხის დამრგვალება','ფულზე მოქმედებები და ფასების შედარება','ფულის ტექსტური ამოცანები'] },

        ],
      },
      {
        number: 8,
        title: "დრო და ლოგიკა",
        units: [
          { number: 13, title: 'დრო და კალენდარი', lessons: ['დროის მიმდევრობა, ღერძი და კალენდარი','გასული დროის ამოცანები'] },
          {
            number: 14,
            title: "კანონზომიერებები და ლოგიკური მსჯელობა",
            lessons: [
              "რიცხვითი და ილუსტრირებული კანონზომიერებები",
              "ჩაფიქრებული რიცხვები, ასაკი და კოდები",
              "შუალედები, გამორიცხვა და სასწორი",
              "პირობების შეხამება და დალაგება",
            ],
          },
        ],
      },
      { number: 9, title: "წილადების შესავალი", units: [
        { number: 15, title: "მთელის ნაწილები", lessons: ["მთელი, ტოლი ნაწილები და ნახევარი", "მესამედი და მეოთხედი"] },
      ] },
      { number: 10, title: "რიცხვები, ფიგურები და ყოველდღიური ამოცანები", units: [
        { number: 16, title: "დამოუკიდებელი მათემატიკური სტრატეგიები", lessons: ['მესამედი და მეოთხედი რაოდენობაში','მთელი ცნობილი წილადი ნაწილის მიხედვით','რამდენიმე ტოლი ნაწილი რაოდენობაში','წილადების ტექსტური ამოცანები','რიგობითი ადგილები','თვლა თანაბარი ბიჯებით','თვლის ცხრილები და წესები','გაორმაგება და განახევრება','მოძრაობა რიცხვით ღერძზე','მოსახერხებელი შეკრება რამდენიმე შესაკრებით','ფასები და საკმარისი თანხა','კალენდარზე დღეებისა და კვირების დათვლა','უცნობი გვერდი და პერიმეტრი','ფიგურების შევსება ტოლი ნაწილებით','პიქტოგრამის გასაღები და რაოდენობები','არჩევანთა წყვილები და მათი რაოდენობა'] },
      ] },
    ],
  },
  {
    grade: 4,
    label: "GRADE 4 — INTERMEDIATE MATHEMATICS",
    topics: [
      {
        number: 1,
        title: "Place Value and Multi-Digit Operations",
        units: [
          {
            number: 1,
            title: 'რიცხვები და რიცხვითი სისტემები',
            lessons: ['რომაული ციფრები, ლუწი და კენტი რიცხვები','თარიღები და ნატურალური რიცხვების დამრგვალება','მარტივი და შედგენილი რიცხვები; შედარება მილიონამდე','შესაბამისი რიცხვები, ნიმუშები და ასეულის ცხრილი','უმცირესი და უდიდესი ლუწი/კენტი რიცხვები; გამრავლება ათზე; ციფრების დათვლა','მოქმედებები რიცხვებზე, უკიდურესი მნიშვნელობები, სხვაობა და საშუალო'],
          },
          {
            number: 2,
            title: 'შეკრება და გამოკლება',
            lessons: ['უცნობი რიცხვები, შეკრება და გამოკლება მილიონამდე','რიცხვის წარმოდგენა ჯამით; მიახლოებითი ჯამები და სხვაობები','მიახლოებითი ტექსტური ამოცანები, ცხრილები და რიცხვითი პირამიდები'],
          },
          {
            number: 3,
            title: 'გამრავლება',
            lessons: ['გამრავლების თვისებები, ტაბულა 12-მდე და უცნობი მამრავლი','სვეტად გამრავლება და ნულით დაბოლოებული რიცხვები','მამრავლების ამოცნობა, დაჯგუფება და გადანაცვლებადობა','ნამრავლების მიახლოება, რამდენიმე მამრავლი და ცხრილის წესები','დამრგვალებული მამრავლები და გადანაცვლებადობა','ერთი და იგივე მამრავლი და გამრავლების ცხრილი'],
          },
          {
            number: 4,
            title: 'გაყოფა',
            lessons: ['გასაყოფი, გამყოფი და გაყოფა 12-მდე','დიდი რიცხვების გაყოფა და ნაშთი','მრგვალი რიცხვების გაყოფა და გაყოფის წესები','ორნიშნა გამყოფი და მიახლოებითი განაყოფი'],
          },
        ],
      },
      {
        number: 2,
        title: "ალგებრა და შედარება",
        units: [
          {
            number: 5,
            title: 'ალგებრა',
            lessons: ['ალგებრული გამოსახულებები და ცვლადები'],
          },
          {
            number: 6,
            title: 'შედარებითი ტექსტური ამოცანები',
            lessons: ['რაოდენობების სხვაობა და ჯერადი შედარება'],
          },
        ],
      },
      {
        number: 3,
        title: "მრავალსაფეხურიანი ამოცანები",
        units: [
          {
            number: 7,
            title: 'მრავალსაფეხურიანი ამოცანები',
            lessons: ['მიახლოებითი ჯამი და შერეული მოქმედებები','მოქმედების ნიშნები, პირობები და შემოწმება','განტოლებები, გათანაბრება და გამრავლება-შეკრება','დრო, შედარება და მოქმედებების თანმიმდევრობა'],
          },
        ],
      },
      {
        number: 4,
        title: "მონაცემები და დიაგრამები",
        units: [
          {
            number: 8,
            title: 'მონაცემთა ანალიზი',
            lessons: ['მონაცემების შეგროვება, ცხრილები და დიაგრამები','პიქტოგრამები, სვეტები და სიხშირე'],
          },
        ],
      },
      {
        number: 5,
        title: 'ფული და ფინანსური ამოცანები',
        units: [{number: 9, title: 'ფინანსური წიგნიერება და ფული', lessons: ['მონეტები, ბანკნოტები და თანხების შედარება','ერთეულის ფასი, ბიუჯეტი და ვალუტა','მრავალსაფეხურიანი ფულადი ამოცანები']}],
      },
      {
        number: 6,
        title: 'გაზომვა',
        units: [{number: 10, title: 'საზომი ერთეულები და ხელსაწყოები', lessons: ['მასის, სიგრძისა და მოცულობის გადაყვანა','საზომი ერთეულების შედარება და მოქმედებები','რაოდენობების შევსება, სახაზავი და ტრანსპორტირი']}],
      },
      {
        number: 7,
        title: 'გეომეტრია',
        units: [{number: 11, title: 'ფიგურები და გაზომვა', lessons: ['ბრტყელი ფიგურები, ნიმუშები და ხაზები','მრავალკუთხედები, გვერდები და წვეროები','წრე, რადიუსი და დიამეტრი','პერიმეტრი, ფართობი და სივრცული ფიგურები','ოთხკუთხედები და ფართობი კვადრატული ერთეულებით','სამკუთხედები, ტოლი ფართობები და ფიგურების დაყოფა']}],
      },
      {
        number: 8,
        title: 'დრო',
        units: [{number: 12, title: 'დროის ამოცანები', lessons: ['დროის მიმდევრობა და გასული დრო','ასაკი, დროის მონაკვეთში შესრულებული სამუშაო და საათობრივი ღირებულება']}],
      },
      {
        number: 9,
        title: 'გეომეტრიის გაგრძელება',
        units: [{number: 19, title: 'ფიგურების კვლევა', lessons: ['წრე, რადიუსი, დიამეტრი და წრეწირი','პერიმეტრი, ფართობი და სივრცული სხეულები','ოთხკუთხედები და კვადრატული ერთეულები','სამკუთხედები, ტოლი ფართობები და ფიგურების დაყოფა']}],
      },
      {
        number: 10, title: 'მოძრაობა და ალბათობა', units: [
          {number: 22, title: 'სიჩქარე, მანძილი და დრო', lessons: ['მოძრაობის სიჩქარე, მანძილი და დრო']},
          {number: 23, title: 'ალბათობა', lessons: ['ალბათობა, შედეგები და კომბინაციები']},
          {number: 30, title: 'შემოწმება — არ არის ახალი სასწავლო გაკვეთილი', lessons: ['დროის, მოძრაობისა და ალბათობის შემოწმება']},
        ],
      },
      { number: 16, title: 'წილადები და ათწილადები', units: [
          {number: 24, title: 'წილადები', lessons: ['მთელის ნაწილები და წილადები ღერძზე','შებრუნებული წილადები და მოქმედებები','წილადების გამრავლება და ტოლობა']},
          {number: 25, title: 'ათწილადები', lessons: ['ათწილადები: ჩაწერა, შედარება და მოქმედებები']},
          {number: 31, title: 'შემოწმება — არ არის ახალი სასწავლო გაკვეთილი', lessons: ['წილადებისა და ათწილადების შემოწმება']},
        ],
      },
      { number: 17, title: 'ლოგიკა და კანონზომიერებები', units: [
          {number: 26, title: 'ლოგიკური მსჯელობა', lessons: ['ჩაფიქრებული რიცხვები და მინიმალური რაოდენობა','ფიგურები, ასაკი, დრო და მონაკვეთები','მასშტაბი, დიაგრამები და რიცხვითი პირობები']},
          {number: 27, title: 'კანონზომიერებები', lessons: ['მიმდევრობები და რიცხვითი სამკუთხედები']},
          {number: 28, title: 'რიცხვითი თავსატეხების გაგრძელება', lessons: ['ჩაფიქრებული რიცხვები და მინიმალური რაოდენობები','ფიგურები, ასაკი და ინტერვალები','სასწორი, დიაგრამები და რიცხვების დალაგება','მიმდევრობები და რიცხვითი სამკუთხედები']},
          {number: 29, title: 'მათემატიკური აღმოჩენები', lessons: ['წრფე, სხივი, მონაკვეთი და მათი ურთიერთობა','რომაული რიცხვები და კალენდარი','დიდი რიცხვების შედარება და შედგენა','თანრიგები, შეკრება და გამოკლება','მამრავლების გადანაცვლება და დაჯგუფება','გაყოფა და ნაშთის შემოწმება','ცვლადი და რიცხვითი გამოსახულებები','სხვაობითა და ჯერადობით შედარება','მოქმედების ნიშნები და თანმიმდევრობა','პიქტოგრამები და მონაცემთა სიხშირე','ერთეულის ფასი და ბიუჯეტი','მასის, სიგრძისა და მოცულობის ერთეულები','ტოლი წილადები და ათწილადები']},
        ],
      },
      {
        number: 11,
        title: "Geometry",
        units: [
          {
            number: 12,
            title: "Lines, Angles, & Angle Pairs (Complementary, Supplementary, Vertical)",
            lessons: [
              "Identifying Lines, Rays, and Line Segments",
              "Recognizing and Measuring Angles",
              "Understanding Complementary and Supplementary Angles",
              "Identifying Vertically Opposite Angles",
              "Finding Missing Angles Using Angle Relationships",
            ],
          },
          {
            number: 13,
            title: "Triangles & Quadrilaterals (Properties & Angle Sums)",
            lessons: [
              "Classifying Triangles by Sides",
              "Classifying Triangles by Angles",
              "Identifying and Classifying Quadrilaterals",
              "Understanding Interior Angle Sums",
              "Solving Problems Using Shape Properties and Angle Sums",
            ],
          },
        ],
      },
      {
        number: 12,
        title: "Measurement, Scale, and Rates",
        units: [
          {
            number: 14,
            title: "Metric Unit Conversions (Length, Mass, Volume)",
            lessons: [
              "Understanding Metric Units and Their Relationships",
              "Converting Between Millimeters, Centimeters, and Meters",
              "Converting Between Grams and Kilograms",
              "Converting Between Milliliters and Liters",
              "Solving Measurement Conversion Problems",
            ],
          },
        ],
      },
      {
        number: 13,
        title: "Data and Statistics",
        units: [
          {
            number: 15,
            title: "Reading & Building Bar, Line, & Pie Charts",
            lessons: [
              "Reading and Interpreting Bar Charts",
              "Creating Bar Charts from Data",
              "Reading and Interpreting Line Graphs",
              "Understanding and Interpreting Pie Charts",
              "Choosing Suitable Charts and Comparing Data",
            ],
          },
        ],
      },
      {
        number: 14,
        title: "Probability and Counting",
        units: [
          {
            number: 16,
            title: "Likelihood Scale & Theoretical Probability",
            lessons: [
              "Understanding Impossible, Unlikely, Likely, and Certain",
              "Describing the Likelihood of Everyday Events",
              "Identifying Possible Outcomes of Simple Experiments",
              "Understanding Theoretical Probability",
              "Comparing Probabilities and Predicting Outcomes",
            ],
          },
        ],
      },
      {
        number: 15,
        title: "Logic, Sequences, and Combinatorics",
        units: [
          {
            number: 17,
            title: "Arithmetic & Geometric Number Sequences",
            lessons: [
              "Identifying Arithmetic Sequences",
              "Finding Common Differences and Missing Terms",
              "Identifying Geometric Sequences",
              "Finding Common Ratios and Missing Terms",
              "Discovering Rules and Solving Sequence Puzzles",
            ],
          },
        ],
      },
    ],
  },
  {
    grade: 5,
    label: "GRADE 5 — INTERMEDIATE MATHEMATICS",
    topics: [
      {number: 20, title: 'მეხუთე კლასი — რიცხვები', units: [{number: 20, title: 'რიცხვები, მოქმედებები და ამოცანები', lessons: ['დიდი რიცხვების შედარება და თანრიგები','რიცხვის შედგენა და რომაული რიცხვები','უარყოფითი რიცხვები, დამრგვალება და ათის ხარისხები','გამყოფები, ჯერადები და მარტივი მამრავლები','უსგ, უსჯ და გაყოფადობა 2-ზე და 4-ზე','გაყოფადობა 3-ზე, 9-ზე, 5-ზე, 10-ზე და 6-ზე','შემოწმება: რიცხვები და გაყოფადობა','დიდი რიცხვების შეკრება, გამოკლება და შეფასება','თანხები, უტოლობები და პირამიდები','გამრავლების თვისებები და სვეტით გამრავლება','გამოტოვებული ციფრები და ნამრავლის შეფასება','სამი მამრავლი და დიდი ნამრავლები','შემოწმება: შეკრება, გამოკლება და გამრავლება','გაყოფის თვისებები და სვეტად გაყოფა','ნაშთი, შეფასება და ფულის განაწილება','უნაშთო გაყოფა და მრავალმოქმედებიანი ამოცანები','მრავალსაფეხურიანი ამოცანები და მანძილი','დროისა და სიჩქარის პოვნა','შემოწმება: გაყოფა და ამოცანები','წილადის მნიშვნელობა და შედარება','ტოლი წილადები და საერთო მნიშვნელი','არასწორი წილადები და შერეული რიცხვები','წილადების დალაგება, შებრუნება და ღერძი','შემოწმება: წილადები და შერეული რიცხვები','სემესტრის გამეორება','დამატებითი ვარჯიში და შევსება','ტოლი მნიშვნელის წილადების შეკრება და გამოკლება','სხვადასხვა მნიშვნელის წილადების მოქმედებები','გამოტოვებული წილადები და ამოცანები','შემოწმება: წილადების შეკრება და გამოკლება','წილადების გამრავლება','შერეული რიცხვების გამრავლება და შედარება','შერეული რიცხვების გამრავლება და გაყოფის შესავალი','წილადებისა და შერეული რიცხვების გაყოფა','წილადების გაყოფის ამოცანები და ათწილადები','შემოწმება: წილადების გამრავლება და გაყოფა','ათწილადების გარდაქმნა, შეკრება და გამოკლება','ათწილადების გამრავლება და გაყოფა','პროცენტები და ფასდაკლება','წილადები, ათწილადები და პროცენტები','პროცენტული ამოცანები და გაზომვა','შემოწმება: ათწილადები და პროცენტები','გაზომვების მოქმედებები და შედარება','შერეული ერთეულები, შეფარდება და მასშტაბი','სემესტრის გამეორება — თამაშები','დაუსრულებელი სამუშაო და გამეორება','საკოორდინატო სიბრტყე','სიბრტყეზე გადაადგილება და კუთხეები','ტრანსპორტირი, უცნობი კუთხეები და სამკუთხედები','ოთხკუთხედები, მრავალკუთხედები და სხეულები','წრფეები და წრის ნაწილები','შემოწმება: კოორდინატები და გეომეტრია','სიმეტრია, პერიმეტრი და ფართობი','სამკუთხედისა და შედგენილი ფიგურის ფართობი','გამოსახულებები, განტოლებები და კვადრატები','კუბები, ხარისხები და ცხრილები','შემოწმება: გეომეტრია და ალგებრა','პიქტოგრამები, სიხშირეები და წრიული დიაგრამები','სვეტოვანი დიაგრამა და შესაძლო მოვლენები','ალბათობა და დრო','გასული დრო, დროის ღერძი და ფული','ხურდა, ფულის მოქმედებები და ბიუჯეტი','ჯარიმა, გადასახადი და დამრგვალება','შემოწმება: მონაცემები, დრო და ფული','კანონზომიერებები და მიმდევრობები','შედარება, ასაკი და პროპორცია','ფიგურები, გზები და ჩაფიქრებული რიცხვი','სამუშაო, მიმართულება და მოქმედებები','შემოწმება: კანონზომიერებები და ლოგიკა','წლის გამეორება: რიცხვები და მოქმედებები','წლის გამეორება: გეომეტრია და ამოცანები','წლის საბოლოო შეჯამება']}]},
      {
        number: 1,
        title: "Place Value and Multi-Digit Operations",
        units: [
          {
            number: 1,
            title: "Order of Operations (PEMDAS / BODMAS)",
            lessons: [
              "Understanding the Order of Operations",
              "Evaluating Expressions with Brackets",
              "Evaluating Expressions with Multiplication and Division",
              "Evaluating Expressions with Addition and Subtraction",
              "Solving Multi-Step Numerical Expressions",
            ],
          },
        ],
      },
      {
        number: 2,
        title: "Factors, Multiples, and Divisibility",
        units: [
          {
            number: 2,
            title: "Prime Factorization & Factor Trees",
            lessons: [
              "Understanding Prime Factorization",
              "Building Factor Trees",
              "Finding Prime Factors of Composite Numbers",
              "Writing Prime Factorization with Exponents",
              "Solving Problems Using Prime Factorization",
            ],
          },
          {
            number: 3,
            title: "Greatest Common Factor (GCF) & Least Common Multiple (LCM)",
            lessons: [
              "Finding the Greatest Common Factor",
              "Finding the Least Common Multiple",
              "Using Prime Factorization to Find the GCF",
              "Using Prime Factorization to Find the LCM",
              "Applying GCF and LCM to Word Problems",
            ],
          },
        ],
      },
      {
        number: 3,
        title: "Fractions",
        units: [
          {
            number: 4,
            title: "Improper Fractions & Mixed Numbers",
            lessons: [
              "Understanding Proper and Improper Fractions",
              "Converting Improper Fractions to Mixed Numbers",
              "Converting Mixed Numbers to Improper Fractions",
              "Comparing Improper Fractions and Mixed Numbers",
              "Solving Problems with Mixed Numbers",
            ],
          },
          {
            number: 5,
            title: "Adding & Subtracting Fractions (Unlike Denominators)",
            lessons: [
              "Finding Common Denominators",
              "Adding Fractions with Unlike Denominators",
              "Subtracting Fractions with Unlike Denominators",
              "Simplifying Fraction Sums and Differences",
              "Solving Word Problems with Fraction Operations",
            ],
          },
        ],
      },
      {
        number: 4,
        title: "Decimals and Percentages",
        units: [
          {
            number: 6,
            title: "Adding, Subtracting, Multiplying, & Dividing Decimals",
            lessons: [
              "Adding Decimals by Aligning Place Values",
              "Subtracting Decimals by Aligning Place Values",
              "Multiplying Decimals by Whole Numbers",
              "Dividing Decimals by Whole Numbers",
              "Solving Multi-Step Decimal Problems",
            ],
          },
          {
            number: 7,
            title: "Converting Between Fractions, Decimals, & Percentages",
            lessons: [
              "Understanding Fractions, Decimals, and Percentages",
              "Converting Fractions to Decimals",
              "Converting Decimals to Percentages",
              "Converting Percentages to Fractions and Decimals",
              "Representing the Same Value in Three Forms",
            ],
          },
        ],
      },
      {
        number: 5,
        title: "Ratios and Proportions",
        units: [
          {
            number: 8,
            title: "Writing & Simplifying Ratios",
            lessons: [
              "Understanding Ratios as Comparisons",
              "Writing Ratios in Different Forms",
              "Comparing Part-to-Part and Part-to-Whole Ratios",
              "Simplifying Ratios",
              "Solving Everyday Ratio Problems",
            ],
          },
          {
            number: 9,
            title: "Equivalent Ratios & Ratio Tables",
            lessons: [
              "Understanding Equivalent Ratios",
              "Generating Equivalent Ratios",
              "Building and Completing Ratio Tables",
              "Finding Missing Values in Ratio Tables",
              "Applying Equivalent Ratios to Real-World Problems",
            ],
          },
        ],
      },
      {
        number: 6,
        title: "Negative Numbers",
        units: [
          {
            number: 10,
            title: "Integers Below Zero & Real-World Contexts (Temperature, Elevation)",
            lessons: [
              "Understanding Positive and Negative Numbers",
              "Locating Integers on a Number Line",
              "Understanding Negative Temperatures",
              "Representing Elevation Above and Below Sea Level",
              "Interpreting Positive and Negative Changes in Context",
            ],
          },
          {
            number: 11,
            title: "Comparing Integers & Absolute Value",
            lessons: [
              "Comparing Positive and Negative Integers",
              "Ordering Integers on a Number Line",
              "Understanding Absolute Value as Distance from Zero",
              "Comparing Absolute Values",
              "Solving Integer Comparison and Distance Problems",
            ],
          },
        ],
      },
      {
        number: 7,
        title: "Powers and Roots",
        units: [
          {
            number: 12,
            title: "Exponents as Repeated Multiplication",
            lessons: [
              "Understanding Bases and Exponents",
              "Writing Repeated Multiplication with Exponents",
              "Evaluating Powers of Whole Numbers",
              "Distinguishing Powers from Multiplication",
              "Applying Exponents to Numerical Patterns",
            ],
          },
          {
            number: 13,
            title: "Squares, Cubes, & Powers of 10",
            lessons: [
              "Understanding Square Numbers",
              "Understanding Cube Numbers",
              "Finding Squares and Cubes of Whole Numbers",
              "Understanding Powers of 10",
              "Using Squares, Cubes, and Powers of 10 in Problems",
            ],
          },
        ],
      },
      {
        number: 8,
        title: "Algebraic Expressions",
        units: [
          {
            number: 14,
            title: "Translating Word Phrases into Algebra",
            lessons: [
              "Understanding Variables and Algebraic Symbols",
              "Translating Addition and Subtraction Phrases",
              "Translating Multiplication and Division Phrases",
              "Writing Expressions with Multiple Operations",
              "Interpreting and Evaluating Expressions from Word Problems",
            ],
          },
        ],
      },
      {
        number: 9,
        title: "Equations and Inequalities",
        units: [
          {
            number: 15,
            title: "Two-Step Linear Equations",
            lessons: [
              "Understanding Two-Step Equations",
              "Solving Equations with Addition and Multiplication",
              "Solving Equations with Subtraction and Multiplication",
              "Solving Equations with Division and Addition or Subtraction",
              "Checking Solutions and Solving Word Problems",
            ],
          },
        ],
      },
      {
        number: 10,
        title: "Coordinate Geometry",
        units: [
          {
            number: 16,
            title: "Horizontal & Vertical Distance on the Grid",
            lessons: [
              "Identifying Horizontal and Vertical Movements",
              "Finding Horizontal Distance Between Points",
              "Finding Vertical Distance Between Points",
              "Calculating Distances Between Grid Points",
              "Solving Coordinate Grid Distance Problems",
            ],
          },
        ],
      },
      {
        number: 11,
        title: "Geometry",
        units: [
          {
            number: 17,
            title: "Perimeter & Area of Polygons (Rectangles, Triangles, Trapezoids)",
            lessons: [
              "Finding the Perimeter of Polygons",
              "Calculating the Area of Rectangles",
              "Calculating the Area of Triangles",
              "Understanding and Calculating the Area of Trapezoids",
              "Solving Multi-Step Perimeter and Area Problems",
            ],
          },
        ],
      },
      {
        number: 12,
        title: "Measurement, Scale, and Rates",
        units: [
          {
            number: 18,
            title: "Scale Drawings, Blueprints, & Map Distances",
            lessons: [
              "Understanding Scale and Scale Drawings",
              "Reading and Interpreting Scale Statements",
              "Calculating Actual Distances from Scaled Drawings",
              "Creating Simple Scale Drawings",
              "Solving Map and Blueprint Measurement Problems",
            ],
          },
        ],
      },
      {
        number: 13,
        title: "Data and Statistics",
        units: [
          {
            number: 19,
            title: "Mean, Median, Mode, & Range",
            lessons: [
              "Understanding Mean as an Average",
              "Calculating the Mean of a Data Set",
              "Finding the Median of Ordered Data",
              "Identifying the Mode and Range",
              "Comparing Data Sets Using Mean, Median, Mode, and Range",
            ],
          },
        ],
      },
    ],
  },
  {
    grade: 6,
    label: "GRADE 6 — INTERMEDIATE MATHEMATICS",
    topics: [
      {number: 20, title: 'მეექვსე კლასი — სასწავლო გაკვეთილები', units: [{number: 20, title: 'რიცხვები, მოქმედებები და წილადები', lessons: ['ნატურალური და დიდი რიცხვები, თანრიგები და რომაული რიცხვები','მარტივი რიცხვები, დაშლა, უსგ და უსჯ','მთელი და რაციონალური რიცხვები, მოდული','შედარება, გამრავლება და გაყოფა','გამრავლებისა და გაყოფის თვისებები','დიდი რიცხვების გაყოფა და ნამრავლები','შეფასება, ამოცანები და ნაშთი','გამოსახულებები და უარყოფითი რიცხვები','რაციონალური რიცხვები და შერეული რიცხვები','შემოწმება: რიცხვები და მოქმედებები','ტოლი წილადები, საერთო მნიშვნელი და შედარება','წილადების შეკრება და გამოკლება','შერეული რიცხვების ჯამი და წილადის გამრავლება','წილადებისა და შერეული რიცხვების ნამრავლი','შებრუნებული რიცხვები და წილადების გაყოფა','წილადიანი გამოსახულებები და ათწილადები','შემოწმება: წილადები და შერეული რიცხვები','ათწილადების შედარება და დამრგვალება','ათწილადების შეკრება, გამოკლება და გამრავლება','ათწილადების ნამრავლის შეფასება და გაყოფა','განაყოფის შეფასება, ათის ხარისხები და უტოლობები','შემოწმება: ათწილადები','სემესტრის გამეორება I','სემესტრის გამეორება II','სემესტრის თამაშები — რეიტინგის გარეშე','დამატებითი დრო და განმტკიცება','წილადები და ათწილადები ერთად I','წილადები და ათწილადები ერთად II','პროცენტები და ფასდაკლება','პროცენტები, მოდელები და გადასახადი','შემოწმება: წილადები, ათწილადები და პროცენტები','ფული და თანხაზე მოქმედებები','ფული და მრავალსაფეხურიანი ამოცანები','დადებითი და უარყოფითი რიცხვები, უტოლობები და წილადები','ათწილადები და მიახლოებითი გამოთვლა','მონაცემები, სიჩქარე და მსგავსი წევრები','შემოწმება: ფული და ამოცანები','ალგებრული კანონები და უცნობი მამრავლი','გამოსახულებები ერთი და ორი ცვლადით','გამოსახულებების მნიშვნელობა და განტოლებები','მრავალსაფეხურიანი გამოსახულებები და უტოლობები','განტოლებები და მასშტაბი','სიგრძის ერთეულები და მილები','საზომი ერთეულები და ტემპერატურა','დრო და განრიგი','შემოწმება: ალგებრა და გაზომვა','საკოორდინატო სიბრტყე და წერტილები','გადაადგილება და სიმეტრია','ხარისხები და ფესვები','ფესვები და მიმდევრობები','კანონზომიერებები და ალბათობა','ფაქტორიალი და საშუალო','მედიანა, მოდა და დიაგრამები','შემოწმება: კოორდინატები, ხარისხები და სტატისტიკა','წრფეები და კუთხეები','პარალელური წრფეები და გადატანა','წრეწირის ელემენტები და კუთხეები','წრე და ოთხკუთხედები','სამკუთხედის კუთხეები','პითაგორას თეორემა და სამკუთხედების ტოლობა','თალესის თეორემა და ტრაპეცია','შემოწმება: კუთხეები, წრეები და სამკუთხედები','პერიმეტრი და ფართობი','გაფერადებული ფიგურები და ტოლფართობიანობა','სივრცული ფიგურები და მოცულობა','ზედაპირის ფართობი და მოცულობა','მონაცემთა ანალიზი','ლოგიკური მსჯელობა','შემოწმება: გეომეტრია, მონაცემები და ლოგიკა','წლის გამეორება I','წლის გამეორება II','საბოლოო გამეორება და პირადი უკუკავშირი']}]},
      {
        number: 3,
        title: "Fractions",
        units: [
          {
            number: 1,
            title: "Multiplying Fractions & Whole Numbers",
            lessons: [
              "Multiplying Fractions by Whole Numbers",
              "Multiplying a Whole Number by a Fraction",
              "Multiplying Fractions Using Visual Models",
              "Multiplying Fractions by Fractions",
              "Solving Word Problems with Fraction Multiplication",
            ],
          },
          {
            number: 2,
            title: "Dividing Fractions & Visual Fraction Models",
            lessons: [
              "Understanding Division of Fractions",
              "Dividing Whole Numbers by Unit Fractions",
              "Dividing Fractions by Whole Numbers",
              "Dividing Fractions Using Visual Models",
              "Solving Fraction Division Word Problems",
            ],
          },
        ],
      },
      {
        number: 4,
        title: "Decimals and Percentages",
        units: [
          {
            number: 3,
            title: "Finding Percentages of Quantities & Percent Change",
            lessons: [
              "Finding 10%, 25%, 50%, and Other Common Percentages",
              "Calculating a Percentage of a Quantity",
              "Finding What Percentage One Quantity Is of Another",
              "Calculating Percentage Increase",
              "Calculating Percentage Decrease and Percent Change",
            ],
          },
          {
            number: 4,
            title: "Applied Percentages: Discounts, Taxes, & Simple Interest",
            lessons: [
              "Calculating Discounts and Sale Prices",
              "Calculating Tax and Final Prices",
              "Finding Original Prices from Discounts",
              "Understanding Simple Interest",
              "Solving Everyday Financial Percentage Problems",
            ],
          },
        ],
      },
      {
        number: 5,
        title: "Ratios and Proportions",
        units: [
          {
            number: 5,
            title: "Unit Rates & Best-Buy Comparisons",
            lessons: [
              "Understanding Rates and Unit Rates",
              "Calculating Price per Unit",
              "Comparing Speeds and Other Everyday Rates",
              "Comparing Unit Prices to Find the Best Buy",
              "Solving Multi-Step Rate Problems",
            ],
          },
          {
            number: 6,
            title: "Solving Proportions & Cross-Multiplication",
            lessons: [
              "Understanding Proportions as Equivalent Ratios",
              "Finding Missing Values in Proportions",
              "Solving Proportions Using Equivalent Ratios",
              "Introducing Cross-Multiplication",
              "Solving Real-World Proportion Problems",
            ],
          },
          {
            number: 7,
            title: "Proportional Sharing & Mixture Problems",
            lessons: [
              "Dividing Quantities in a Given Ratio",
              "Finding Each Share in Proportional Sharing",
              "Scaling Recipes and Mixtures",
              "Solving Mixture Problems with Ratios",
              "Applying Proportional Reasoning to Multi-Step Problems",
            ],
          },
        ],
      },
      {
        number: 6,
        title: "Negative Numbers",
        units: [
          {
            number: 8,
            title: "Adding & Subtracting Negative Numbers",
            lessons: [
              "Adding Integers on a Number Line",
              "Adding Positive and Negative Integers",
              "Subtracting Integers on a Number Line",
              "Subtracting Negative Numbers",
              "Solving Real-World Integer Addition and Subtraction Problems",
            ],
          },
        ],
      },
      {
        number: 7,
        title: "Powers and Roots",
        units: [
          {
            number: 9,
            title: "Square Roots & Cube Roots",
            lessons: [
              "Understanding Square Roots",
              "Finding Square Roots of Perfect Squares",
              "Understanding Cube Roots",
              "Finding Cube Roots of Perfect Cubes",
              "Solving Problems with Squares, Square Roots, Cubes, and Cube Roots",
            ],
          },
        ],
      },
      {
        number: 8,
        title: "Algebraic Expressions",
        units: [
          {
            number: 10,
            title: "Combining Like Terms",
            lessons: [
              "Identifying Like and Unlike Terms",
              "Understanding Coefficients and Constants",
              "Combining Like Terms Using Addition",
              "Combining Like Terms Using Subtraction",
              "Simplifying Multi-Term Algebraic Expressions",
            ],
          },
          {
            number: 11,
            title: "Distributive Property & Expanding Brackets",
            lessons: [
              "Understanding the Distributive Property",
              "Expanding Brackets with Addition",
              "Expanding Brackets with Subtraction",
              "Expanding Expressions with Negative Coefficients",
              "Expanding and Simplifying Algebraic Expressions",
            ],
          },
        ],
      },
      {
        number: 9,
        title: "Equations and Inequalities",
        units: [
          {
            number: 12,
            title: "Equations with Variables on Both Sides",
            lessons: [
              "Understanding Variables on Both Sides of an Equation",
              "Collecting Variable Terms on One Side",
              "Solving Equations with Variables on Both Sides",
              "Solving Equations with Brackets on Both Sides",
              "Checking Solutions and Solving Equation Word Problems",
            ],
          },
          {
            number: 13,
            title: "Writing & Graphing Inequalities on a Number Line",
            lessons: [
              "Understanding Inequality Symbols",
              "Translating Word Statements into Inequalities",
              "Representing Inequalities on a Number Line",
              "Solving One-Step Inequalities",
              "Interpreting and Checking Inequality Solutions",
            ],
          },
        ],
      },
      {
        number: 10,
        title: "Coordinate Geometry",
        units: [
          {
            number: 14,
            title: "Reflections & Translations on the Coordinate Plane",
            lessons: [
              "Understanding Translations on a Coordinate Grid",
              "Translating Points Horizontally and Vertically",
              "Understanding Reflections Across the Axes",
              "Reflecting Points and Shapes on the Coordinate Plane",
              "Combining Translations and Reflections",
            ],
          },
        ],
      },
      {
        number: 11,
        title: "Geometry",
        units: [
          {
            number: 15,
            title: "Circles: Radius, Diameter, Circumference, & Area",
            lessons: [
              "Identifying the Center, Radius, and Diameter",
              "Understanding the Relationship Between Radius and Diameter",
              "Understanding Pi and Circumference",
              "Calculating the Circumference of a Circle",
              "Understanding and Calculating the Area of a Circle",
            ],
          },
          {
            number: 16,
            title: "3D Nets & Surface Area",
            lessons: [
              "Understanding 3D Solids and Their Nets",
              "Identifying Nets of Cubes and Cuboids",
              "Connecting 2D Nets to 3D Shapes",
              "Calculating Surface Area by Adding Face Areas",
              "Solving Surface-Area Problems with 3D Solids",
            ],
          },
        ],
      },
      {
        number: 13,
        title: "Data and Statistics",
        units: [
          {
            number: 17,
            title: "Choosing the Best Average & Spotting Outliers",
            lessons: [
              "Comparing Mean, Median, and Mode",
              "Choosing an Appropriate Average for a Data Set",
              "Understanding Outliers in Data",
              "Exploring How Outliers Affect the Mean and Median",
              "Interpreting and Comparing Data Sets with Outliers",
            ],
          },
          {
            number: 18,
            title: "Histograms & Frequency Tables",
            lessons: [
              "Understanding Frequency and Tally Tables",
              "Organizing Data into Frequency Tables",
              "Understanding Class Intervals in Grouped Data",
              "Reading and Interpreting Histograms",
              "Creating Histograms and Comparing Distributions",
            ],
          },
        ],
      },
      {
        number: 14,
        title: "Probability and Counting",
        units: [
          {
            number: 19,
            title: "Experimental Probability & Simulations",
            lessons: [
              "Understanding Experimental Probability",
              "Recording Outcomes of Repeated Experiments",
              "Calculating Experimental Probabilities",
              "Comparing Experimental and Theoretical Probability",
              "Using Simulations to Investigate Chance",
            ],
          },
        ],
      },
      {
        number: 15,
        title: "Logic, Sequences, and Combinatorics",
        units: [
          {
            number: 20,
            title: "Visual Growth Patterns & Finding the n-th Term",
            lessons: [
              "Identifying Visual Growth Patterns",
              "Building Tables for Growing Patterns",
              "Finding the Rule for a Growing Pattern",
              "Connecting Pattern Rules to Algebraic Expressions",
              "Finding and Using the n-th Term of a Sequence",
            ],
          },
        ],
      },
    ],
  },
  {
    grade: 7,
    label: "GRADE 7 — INTERMEDIATE MATHEMATICS",
    topics: [
      {number:20,title:'მეშვიდე კლასი — სასწავლო გაკვეთილები',units:[{number:20,title:'რიცხვები, სიმრავლეები და მიმდევრობები',lessons:['რიცხვები და მოქმედებები I','რიცხვები და მოქმედებები II','რიცხვები და მოქმედებები III','რიცხვები და მოქმედებები IV','რიცხვები და მოქმედებები V','შედარება და დალაგება','დალაგება და სიმრავლეები I','შემოწმება: რიცხვები და შედარება','სიმრავლეები II','სიმრავლეები III და მიმდევრობები I','მიმდევრობები II — არითმეტიკული პროგრესია','მიმდევრობები III — გეომეტრიული პროგრესია','შემოწმება: სიმრავლეები და მიმდევრობები','ხარისხები და ფესვები I','ხარისხები და ფესვები II','ფესვები და გამოსახულებები I','ცვლადიანი გამოსახულებები II','ცვლადიანი გამოსახულებები III','შემოწმება: ხარისხები, ფესვები და გამოსახულებები','განტოლებები და უტოლობები I','განტოლებები და უტოლობები II','განტოლებები და უტოლობები III','განტოლებები და უტოლობები IV','შემოწმება: განტოლებები და უტოლობები','სემესტრის გამეორება — რეიტინგის გარეშე','დამატებითი დრო და განმტკიცება','პროპორცია და პროცენტი I','პროპორცია და პროცენტი II','პროპორცია და პროცენტი III','მრავალსაფეხურიანი ამოცანები I','ამოცანები და შუალედები','შემოწმება: პროპორცია, პროცენტი და ამოცანები','საკოორდინატო სიბრტყე II','საკოორდინატო სიბრტყე III','მონაცემები და სტატისტიკა I','მონაცემები და სტატისტიკა II','შემოწმება: კოორდინატები და მონაცემები','ალბათობა I','ალბათობა II','დათვლის მეთოდები','ლოგიკა I','ლოგიკა II','შემოწმება: ალბათობა და ლოგიკა','სემესტრის გამეორება — თამაშები','დამატებითი დრო და განმტკიცება','სემესტრის დასასრულის დამატებითი დრო','წრფეები, კუთხეები და წრეწირები I','წრფეები, კუთხეები და წრეწირები II','წრფეები, კუთხეები და წრეწირები III','წრფეები, კუთხეები და წრეწირები IV','წრეწირები და სამკუთხედები I','შემოწმება: წრფეები, კუთხეები და წრეწირები','სამკუთხედები II','სამკუთხედები III','სამკუთხედები IV','სამკუთხედები V და ოთხკუთხედები I','შემოწმება: სამკუთხედები']} ]},
      {
        number: 6,
        title: "Negative Numbers",
        units: [
          {
            number: 1,
            title: "Multiplying & Dividing Negative Numbers",
            lessons: [
              "Understanding the Rules for Multiplying Integers",
              "Multiplying Positive and Negative Numbers",
              "Understanding the Rules for Dividing Integers",
              "Dividing Positive and Negative Numbers",
              "Solving Multi-Step Problems with Integer Operations",
            ],
          },
        ],
      },
      {
        number: 7,
        title: "Powers and Roots",
        units: [
          {
            number: 2,
            title: "Basic Exponent Laws & Scientific Notation Intro",
            lessons: [
              "Multiplying Powers with the Same Base",
              "Dividing Powers with the Same Base",
              "Understanding Zero and Negative Exponents",
              "Understanding Scientific Notation",
              "Converting Between Scientific Notation and Standard Form",
            ],
          },
        ],
      },
      {
        number: 8,
        title: "Algebraic Expressions",
        units: [
          {
            number: 3,
            title: "Factoring Simple Linear Expressions",
            lessons: [
              "Understanding Factors in Algebraic Expressions",
              "Finding the Greatest Common Factor of Terms",
              "Factoring Expressions Using the Greatest Common Factor",
              "Factoring Expressions with Positive and Negative Terms",
              "Expanding and Factoring Expressions: Connecting the Two Processes",
            ],
          },
        ],
      },
      {
        number: 9,
        title: "Equations and Inequalities",
        units: [
          {
            number: 4,
            title: "Solving One- & Two-Step Inequalities",
            lessons: [
              "Understanding Inequalities and Their Solutions",
              "Solving One-Step Inequalities Using Addition and Subtraction",
              "Solving One-Step Inequalities Using Multiplication and Division",
              "Solving Two-Step Inequalities",
              "Graphing and Checking Inequality Solutions",
            ],
          },
        ],
      },
      {
        number: 10,
        title: "Coordinate Geometry",
        units: [
          {
            number: 5,
            title: "Plotting Linear Patterns & Intro to Slope",
            lessons: [
              "Identifying Patterns in Coordinate Tables",
              "Plotting Ordered Pairs on the Coordinate Plane",
              "Connecting Tables, Patterns, and Graphs",
              "Understanding Slope as Steepness and Rate of Change",
              "Finding Slope from Simple Graphs and Points",
            ],
          },
        ],
      },
      {
        number: 11,
        title: "Geometry",
        units: [
          {
            number: 6,
            title: "Volume of Prisms & Cylinders",
            lessons: [
              "Understanding Volume and Cubic Units",
              "Calculating the Volume of Rectangular Prisms",
              "Finding the Volume of Triangular Prisms",
              "Understanding and Calculating the Volume of Cylinders",
              "Solving Multi-Step Volume Problems",
            ],
          },
        ],
      },
      {
        number: 12,
        title: "Measurement, Scale, and Rates",
        units: [
          {
            number: 7,
            title: "Time, Speed, & Distance Fundamentals",
            lessons: [
              "Understanding the Relationship Between Distance, Speed, and Time",
              "Calculating Speed from Distance and Time",
              "Calculating Distance from Speed and Time",
              "Calculating Travel Time from Distance and Speed",
              "Converting Units and Solving Everyday Travel Problems",
            ],
          },
          {
            number: 8,
            title: "Relative Speed & Multi-Leg Journey Problems",
            lessons: [
              "Understanding Relative Speed",
              "Calculating Relative Speed When Moving in the Same Direction",
              "Calculating Relative Speed When Moving in Opposite Directions",
              "Solving Journeys with Multiple Stages",
              "Solving Multi-Step Journey Problems with Schedules and Stops",
            ],
          },
        ],
      },
      {
        number: 13,
        title: "Data and Statistics",
        units: [
          {
            number: 9,
            title: "Interpreting Misleading Graphs & Real Data",
            lessons: [
              "Recognizing Different Types of Graphs",
              "Identifying Truncated Axes and Misleading Scales",
              "Understanding How Graph Design Can Distort Comparisons",
              "Evaluating Claims Made from Data",
              "Analyzing Real Data and Communicating Evidence-Based Conclusions",
            ],
          },
        ],
      },
      {
        number: 14,
        title: "Probability and Counting",
        units: [
          {
            number: 10,
            title: "Sample Spaces, Grids, & Tree Diagrams",
            lessons: [
              "Understanding Outcomes and Sample Spaces",
              "Listing Outcomes Systematically",
              "Representing Possible Outcomes with Grids",
              "Constructing and Reading Tree Diagrams",
              "Calculating Probabilities from Sample Spaces",
            ],
          },
          {
            number: 11,
            title: "Compound Events (Independent & Dependent)",
            lessons: [
              "Understanding Compound Events",
              "Identifying Independent and Dependent Events",
              "Calculating Probabilities of Independent Events",
              "Calculating Probabilities of Dependent Events",
              "Solving Multi-Step Compound Probability Problems",
            ],
          },
        ],
      },
      {
        number: 15,
        title: "Logic, Sequences, and Combinatorics",
        units: [
          {
            number: 12,
            title: "The Counting Principle & Permutations",
            lessons: [
              "Using Organized Lists and Tables to Count Outcomes",
              "Understanding the Fundamental Counting Principle",
              "Applying the Counting Principle to Multi-Stage Choices",
              "Understanding Permutations and Ordered Arrangements",
              "Solving Counting Problems Involving Arrangements",
            ],
          },
          {
            number: 13,
            title: "Combinations & Handshake-Style Problems",
            lessons: [
              "Understanding Combinations as Selections Without Order",
              "Distinguishing Combinations from Permutations",
              "Counting Pairs and Groups Systematically",
              "Solving Handshake and Connection Problems",
              "Applying Combinations to Real-World Counting Problems",
            ],
          },
          {
            number: 14,
            title: "Deductive Logic Grids, Pigeonhole Principle, & Olympiad Puzzles",
            lessons: [
              "Organizing Clues in Deductive Logic Grids",
              "Using Elimination to Solve Logic Puzzles",
              "Understanding the Pigeonhole Principle",
              "Applying the Pigeonhole Principle to Counting Problems",
              "Solving Multi-Step Mathematical Olympiad Puzzles",
            ],
          },
        ],
      },
      {
        number: 16,
        title: "Real-World Math Projects",
        units: [
          {
            number: 15,
            title: "Planning a Trip (Distance, Fuel/Ticket Costs, & Schedules)",
            lessons: [
              "Comparing Destinations and Planning a Route",
              "Calculating Journey Distances and Travel Times",
              "Estimating Fuel or Ticket Costs",
              "Building a Realistic Travel Schedule",
              "Creating and Evaluating a Complete Trip Budget",
            ],
          },
          {
            number: 16,
            title: "Running a Mini-Business (Pricing, Discounts, & Profit Margins)",
            lessons: [
              "Calculating Costs and Setting Selling Prices",
              "Calculating Revenue and Total Costs",
              "Understanding Profit and Loss",
              "Applying Discounts and Calculating Profit Margins",
              "Creating a Simple Business Budget and Evaluating Profitability",
            ],
          },
          {
            number: 17,
            title: "Designing a Room or Park (Scale, Area, & Material Budgets)",
            lessons: [
              "Reading and Creating Scale Plans",
              "Measuring Spaces and Calculating Areas",
              "Dividing a Design into Measurable Sections",
              "Estimating Material Quantities and Costs",
              "Producing a Scaled Design with a Materials Budget",
            ],
          },
          {
            number: 18,
            title: "Data Detective Investigation (Analyzing Surveys & Making Predictions)",
            lessons: [
              "Designing Clear and Unbiased Survey Questions",
              "Collecting and Organizing Survey Data",
              "Choosing Suitable Tables, Charts, and Averages",
              "Identifying Patterns, Limitations, and Possible Biases",
              "Presenting Evidence-Based Conclusions and Predictions",
            ],
          },
        ],
      },
    ],
  },
];

// New supplementary units are appended; all existing lesson identifiers stay unchanged.
for (const [grade, unit, topic] of [[1,26,24],[2,16,12],[3,17,11],[4,32,18],[5,33,19],[6,21,21],[7,21,21]] as const) {
  const lessons=ADDITIONAL_LESSONS.filter(item=>item.id.startsWith(`g${grade}-u${unit}-`));
  LESSON_CATALOG.find(item=>item.grade===grade)!.topics.push({number:topic,title:'დამატებითი პრაქტიკა',units:[{number:unit,title:'მათემატიკის დამატებითი გაკვეთილები',lessons:lessons.map(item=>item.title)}]});
}

// Populate only the existing Grade 4–7 slots selected for supplementary lessons.
for (const lesson of [...ADDITIONAL_LESSONS, ...GRADE7_COMPLETION_LESSONS].filter(item => /^g[4-7]-/.test(item.id))) {
  const match = /^g([4-7])-u(\d+)-l(\d+)$/.exec(lesson.id)!;
  const grade = LESSON_CATALOG.find(item => item.grade === Number(match[1]))!;
  const unit = grade.topics.flatMap(topic => topic.units).find(item => item.number === Number(match[2]));
  if (!unit || Number(match[3]) > unit.lessons.length) throw new Error(`Missing placeholder: ${lesson.id}`);
  unit.lessons[Number(match[3]) - 1] = lesson.title;
}
