
export interface AcademicPath {
    profession: string;
    graduations: string[];
    topUniversities: { name: string; type: 'Pública' | 'Privada' }[];
    onlineCourses: { platform: string; course: string }[];
    certifications: string[];
}

export const academicPathsData: AcademicPath[] = [
    {
        profession: "Desenvolvimento de Software",
        graduations: ["Ciência da Computação", "Engenharia de Software", "Sistemas de Informação", "Análise e Desenvolvimento de Sistemas"],
        topUniversities: [
            { name: "USP", type: 'Pública' },
            { name: "UNICAMP", type: 'Pública' },
            { name: "FIAP", type: 'Privada' },
            { name: "PUC-Rio", type: 'Privada' },
        ],
        onlineCourses: [
            { platform: "Alura", course: "Formação Desenvolvedor Full-Stack" },
            { platform: "Coursera", course: "Google IT Automation with Python" },
            { platform: "Udemy", course: "The Web Developer Bootcamp" },
        ],
        certifications: ["AWS Certified Developer", "Microsoft Certified: Azure Developer", "Scrum Master (CSM)"],
    },
    {
        profession: "Ciência de Dados",
        graduations: ["Ciência de Dados", "Estatística", "Ciência da Computação", "Engenharia da Computação"],
        topUniversities: [
            { name: "FGV", type: 'Privada' },
            { name: "USP", type: 'Pública' },
            { name: "ITA", type: 'Pública' },
            { name: "Insper", type: 'Privada' },
        ],
        onlineCourses: [
            { platform: "Data Science Academy", course: "Formação Cientista de Dados" },
            { platform: "Coursera", course: "IBM Data Science Professional Certificate" },
        ],
        certifications: ["TensorFlow Developer Certificate", "Azure Data Scientist Associate"],
    },
     {
        profession: "Advocacia",
        graduations: ["Direito"],
        topUniversities: [
            { name: "USP", type: 'Pública' },
            { name: "FGV Direito SP", type: 'Privada' },
            { name: "UFMG", type: 'Pública' },
        ],
        onlineCourses: [
            { platform: "Future Law", course: "Legal Hacking e Inovação" },
        ],
        certifications: ["Exame da OAB", "Certificação em Compliance (CPC-A)"],
    }
];
