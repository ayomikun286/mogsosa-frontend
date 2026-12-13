import { GraduationCap, School } from "lucide-react";
import Container from "../../components/public/layout/Container.jsx";

const DEFAULT_OLD_STUDENTS = [
  {
    id: "abdur-rahman-abdullah",
    name: "Prof. Abdur-Rahman Oladele Abdullah",
    role: "OLD STUDENT, 1979 TO 1984",
    description:
      "Pioneer Vice-Chancellor of Minaret University and a professor of animal breeding, genetics and biometrics.",
    source: "Source: Minaret University biography",
  },
  {
    id: "nureni-adeniran",
    name: "Dr Nureni Aderemi Adeniran",
    role: "OLD STUDENT",
    description:
      "Executive Chairman of the Oyo State Universal Basic Education Board (SUBEB) and legal practitioner.",
    source: "Source: Public biography and news reports",
  },
];

const DEFAULT_TEACHERS_AND_GOVERNORS = [
  {
    id: "tajudeen-akanji",
    name: "Prof. Tajudeen Akanji",
    role: "FORMER TEACHER",
    description: "Guest lecturer at the 2019 Golden Jubilee.",
    source: "Source: Nigerian Tribune, November 2019",
  },
  {
    id: "moses-olateju",
    name: "Prof. Moses Adesola Olateju",
    role: "FORMER TEACHER",
    description:
      "Professor of English and academic administrator who taught at the school earlier in his career.",
    source: "Source: Published academic profile",
  },
];

function PersonRecordCard({ person }) {
  return (
    <article className="rounded-2xl border border-ivory-300/80 bg-[#faf7f2] p-6 sm:p-7 shadow-2xs space-y-2.5">
      <h4 className="font-heading text-lg sm:text-xl font-semibold text-heritage-950 leading-snug">
        {person.name}
      </h4>

      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-heritage-800">
        {person.role}
      </p>

      <p className="text-sm sm:text-base leading-relaxed text-ink-muted pt-0.5">
        {person.description}
      </p>

      {person.source && (
        <p className="pt-1 text-xs sm:text-sm italic leading-relaxed text-ink-muted/90">
          {person.source}
        </p>
      )}
    </article>
  );
}

function PeopleInOurStorySection({
  eyebrow = "PEOPLE IN OUR STORY",
  title = "Old students and teachers in public records",
  subtitle = "Named in their own published biographies or in newspaper reports. If you are listed here and would like a correction, please contact the association.",
  oldStudents = DEFAULT_OLD_STUDENTS,
  teachersAndGovernors = DEFAULT_TEACHERS_AND_GOVERNORS,
}) {
  return (
    <section className="py-12 lg:px-12 sm:py-16 bg-white">
      <Container size="wide">
        {/* Section Header */}
        <div className="mb-10 sm:mb-12 max-w-2xl space-y-3">
          <p className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] text-heritage-800">
            {eyebrow}
          </p>

          <h2 className="font-heading text-3xl sm:text-4xl lg:text-[2.6rem] font-semibold leading-[1.15] tracking-tight text-heritage-950">
            {title}
          </h2>

          {/* <p className="text-sm sm:text-base leading-relaxed text-ink-muted">
            {subtitle}
          </p> */}
        </div>

        {/* Two-Column Directory */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-start">
          {/* Left Column: Old students */}
          <div className="space-y-5">
            <div className="flex items-center gap-2.5 text-heritage-950">
              <GraduationCap
                size={22}
                strokeWidth={1.9}
                className="shrink-0 text-heritage-800"
              />
              <h3 className="font-heading text-xl sm:text-2xl font-semibold">
                Old students
              </h3>
            </div>

            <div className="space-y-4">
              {oldStudents.map((person) => (
                <PersonRecordCard key={person.id} person={person} />
              ))}
            </div>
          </div>

          {/* Right Column: Teachers and governors */}
          <div className="space-y-5">
            <div className="flex items-center gap-2.5 text-heritage-950">
              <School
                size={21}
                strokeWidth={1.9}
                className="shrink-0 text-heritage-800"
              />
              <h3 className="font-heading text-xl sm:text-2xl font-semibold">
                Teachers and governors
              </h3>
            </div>

            <div className="space-y-4">
              {teachersAndGovernors.map((person) => (
                <PersonRecordCard key={person.id} person={person} />
              ))}
            </div>
          </div>

         </div>
          
      </Container>
    </section>
  );
}

export default PeopleInOurStorySection;