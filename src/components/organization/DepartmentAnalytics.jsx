import React from "react";
import { useQuery } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { TrendingUp, Users, Activity, Award } from "lucide-react";

const translations = {
  fr: {
    title: "Analytics par département",
    employees: "Employés",
    participation: "Participation",
    avgWellness: "Bien-être moyen",
    topPerformer: "Top performer",
    distribution: "Distribution des employés",
    wellnessComparison: "Comparaison du bien-être",
    participationRates: "Taux de participation"
  },
  en: {
    title: "Department Analytics",
    employees: "Employees",
    participation: "Participation",
    avgWellness: "Avg Wellness",
    topPerformer: "Top Performer",
    distribution: "Employee Distribution",
    wellnessComparison: "Wellness Comparison",
    participationRates: "Participation Rates"
  }
};

export default function DepartmentAnalytics({ organization, language = "fr" }) {
  const t = translations[language];

  const { data: departments } = useQuery({
    queryKey: ['departments', organization?.id],
    queryFn: () => base44.entities.Department.filter({ organization_id: organization?.id }),
    enabled: !!organization?.id,
    initialData: [],
  });

  const { data: allMembers } = useQuery({
    queryKey: ['organizationMembers'],
    queryFn: () => base44.entities.OrganizationMember.list(),
    initialData: [],
  });

  // Filter members for this organization
  const members = organization ? allMembers.filter(m => m.organization_id === organization.id) : [];

  const { data: assessments } = useQuery({
    queryKey: ['allAssessments'],
    queryFn: () => base44.entities.WellnessAssessment.list('-date', 1000),
    initialData: [],
  });

  // Calculate department metrics
  const departmentMetrics = departments.map(dept => {
    const deptMembers = members.filter(m => m.department === dept.name && m.status === 'active');
    const deptEmails = deptMembers.map(m => m.user_email);
    
    const activeMembers = deptMembers.filter(m => 
      m.last_assessment_date && 
      new Date(m.last_assessment_date) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    );

    const deptAssessments = assessments.filter(a => deptEmails.includes(a.created_by));
    const avgWellness = deptAssessments.length > 0
      ? Math.round(deptAssessments.reduce((sum, a) => sum + (100 - a.total_score), 0) / deptAssessments.length)
      : 0;

    const participationRate = deptMembers.length > 0
      ? Math.round((activeMembers.length / deptMembers.length) * 100)
      : 0;

    return {
      name: dept.name,
      color: dept.color,
      employeeCount: deptMembers.length,
      activeCount: activeMembers.length,
      participationRate,
      avgWellness,
      assessmentCount: deptAssessments.length
    };
  }).filter(m => m.employeeCount > 0);

  // Find top performer
  const topDept = departmentMetrics.reduce((best, dept) => 
    dept.avgWellness > (best?.avgWellness || 0) ? dept : best
  , null);

  // Prepare chart data
  const employeeDistribution = departmentMetrics.map(m => ({
    name: m.name,
    value: m.employeeCount
  }));

  const wellnessData = departmentMetrics.map(m => ({
    name: m.name,
    wellness: m.avgWellness
  }));

  const participationData = departmentMetrics.map(m => ({
    name: m.name,
    rate: m.participationRate
  }));

  if (departmentMetrics.length === 0) {
    return (
      <Card className="border-none shadow-lg">
        <CardContent className="p-8 text-center">
          <p className="text-gray-600">Aucune donnée disponible</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="border-none shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Users className="w-5 h-5 text-blue-600" />
              <p className="text-xs text-gray-600">{t.employees}</p>
            </div>
            <p className="text-2xl font-bold">{members.filter(m => m.status === 'active').length}</p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Activity className="w-5 h-5 text-green-600" />
              <p className="text-xs text-gray-600">{t.participation}</p>
            </div>
            <p className="text-2xl font-bold">
              {Math.round(
                (departmentMetrics.reduce((sum, d) => sum + d.activeCount, 0) / 
                departmentMetrics.reduce((sum, d) => sum + d.employeeCount, 0)) * 100
              )}%
            </p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              <p className="text-xs text-gray-600">{t.avgWellness}</p>
            </div>
            <p className="text-2xl font-bold">
              {Math.round(
                departmentMetrics.reduce((sum, d) => sum + d.avgWellness * d.employeeCount, 0) /
                departmentMetrics.reduce((sum, d) => sum + d.employeeCount, 0)
              )}%
            </p>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <Award className="w-5 h-5 text-orange-600" />
              <p className="text-xs text-gray-600">{t.topPerformer}</p>
            </div>
            <p className="text-sm font-bold truncate">{topDept?.name || '-'}</p>
            <p className="text-xs text-gray-600">{topDept?.avgWellness}% wellness</p>
          </CardContent>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid md:grid-cols-2 gap-4">
        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="text-base">{t.distribution}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={employeeDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => entry.name}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {employeeDistribution.map((entry, index) => {
                    const dept = departmentMetrics.find(d => d.name === entry.name);
                    return <Cell key={`cell-${index}`} fill={dept?.color || '#3b82f6'} />;
                  })}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="border-none shadow-lg">
          <CardHeader>
            <CardTitle className="text-base">{t.wellnessComparison}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={wellnessData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Bar dataKey="wellness" radius={[8, 8, 0, 0]}>
                  {wellnessData.map((entry, index) => {
                    const dept = departmentMetrics.find(d => d.name === entry.name);
                    return <Cell key={`cell-${index}`} fill={dept?.color || '#3b82f6'} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-lg">
        <CardHeader>
          <CardTitle className="text-base">{t.participationRates}</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={participationData} layout="horizontal">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" domain={[0, 100]} />
              <YAxis type="category" dataKey="name" width={100} />
              <Tooltip />
              <Bar dataKey="rate" radius={[0, 8, 8, 0]}>
                {participationData.map((entry, index) => {
                  const dept = departmentMetrics.find(d => d.name === entry.name);
                  return <Cell key={`cell-${index}`} fill={dept?.color || '#3b82f6'} />;
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}