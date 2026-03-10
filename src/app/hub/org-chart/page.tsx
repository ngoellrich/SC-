"use client";

interface OrgMember {
  name: string;
  title: string;
  children?: OrgMember[];
}

const ORG_DATA: OrgMember = {
  name: "Pablo Valdivia",
  title: "Chief Executive Officer",
  children: [
    {
      name: "Noah Goellrich",
      title: "Chief Product Officer",
      children: [
        { name: "Matt Taton", title: "Sr. Coordinator" },
      ],
    },
    {
      name: "Jon Seber",
      title: "Chief Strategic Officer",
      children: [
        { name: "Emilio Calderini", title: "Independent Sales Rep" },
        {
          name: "Luiz DaSilva",
          title: "Independent Sales Rep",
          children: [
            { name: "Darwil Martin Caceres", title: "Independent Sales Rep" },
            { name: "Santiago Serna", title: "Independent Sales Rep" },
          ],
        },
      ],
    },
  ],
};

function AvatarBadge() {
  return (
    <div className="w-20 h-20 rounded-full bg-[#1C1C1C] border-4 border-[#FFB300] flex items-center justify-center mx-auto">
      <span className="text-[#FFB300] font-bold text-xl font-[family-name:var(--font-heading)]">
        SC
      </span>
    </div>
  );
}

function OrgNode({ member }: { member: OrgMember }) {
  const hasChildren = member.children && member.children.length > 0;

  return (
    <div className="flex flex-col items-center">
      {/* Person card */}
      <div className="flex flex-col items-center text-center">
        <p className="text-sm font-semibold text-gray-900 dark:text-white mb-2">
          {member.name}
        </p>
        <AvatarBadge />
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-2">
          {member.title}
        </p>
      </div>

      {/* Children */}
      {hasChildren && (
        <>
          {/* Vertical connector from parent */}
          <div className="w-px h-6 bg-gray-300 dark:bg-gray-600" />

          {/* Horizontal connector bar */}
          {member.children!.length > 1 && (
            <div
              className="h-px bg-gray-300 dark:bg-gray-600"
              style={{
                width: `${(member.children!.length - 1) * 200}px`,
              }}
            />
          )}

          {/* Children row */}
          <div className="flex gap-8 items-start">
            {member.children!.map((child) => (
              <div key={child.name} className="flex flex-col items-center">
                {/* Vertical connector to child */}
                <div className="w-px h-6 bg-gray-300 dark:bg-gray-600" />
                <OrgNode member={child} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default function OrgChartPage() {
  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-gray-900 dark:text-white font-bold text-3xl font-[family-name:var(--font-heading)]">
          Organization Chart
        </h1>
        <p className="text-gray-500 text-sm mt-1">
          Our team structure and reporting hierarchy
        </p>
      </div>

      {/* Org chart */}
      <div className="flex justify-center overflow-x-auto py-8">
        <OrgNode member={ORG_DATA} />
      </div>
    </div>
  );
}
