'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { SKILL_CATEGORIES, SkillCategory, SkillItem } from '@/lib/skills-data';

interface SkillsCatalogClientProps {
  initialSkills: SkillItem[];
}

const PAGE_SIZE = 24;

export default function SkillsCatalogClient({ initialSkills }: SkillsCatalogClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | SkillCategory>('All');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: initialSkills.length };
    for (const cat of SKILL_CATEGORIES) {
      counts[cat] = 0;
    }
    for (const skill of initialSkills) {
      counts[skill.category] = (counts[skill.category] || 0) + 1;
    }
    return counts;
  }, [initialSkills]);

  const filteredSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return initialSkills.filter((skill) => {
      const matchesCategory =
        selectedCategory === 'All' || skill.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!q) return true;

      const searchable = [
        skill.title,
        skill.short_description,
        skill.category,
        skill.target_tools.join(' '),
        skill.placeholders.join(' '),
      ]
        .join(' ')
        .toLowerCase();

      return searchable.includes(q);
    });
  }, [initialSkills, searchQuery, selectedCategory]);

  const visibleSkills = useMemo(
    () => filteredSkills.slice(0, visibleCount),
    [filteredSkills, visibleCount]
  );

  const remainingCount = Math.max(0, filteredSkills.length - visibleSkills.length);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setVisibleCount(PAGE_SIZE);
  };

  const handleCategoryChange = (category: 'All' | SkillCategory) => {
    setSelectedCategory(category);
    setVisibleCount(PAGE_SIZE);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setVisibleCount(PAGE_SIZE);
  };

  const handleLoadMore = () => {
    setVisibleCount((prev) => prev + PAGE_SIZE);
  };

  return (
    <div className="skills-catalog">
      {/* Search & Category Filter Toolbar */}
      <div className="skills-toolbar">
        <div className="skills-search-box">
          <svg
            className="skills-search-box__icon"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search 350+ skills by task, SKILL.md workflow, or AI tool (e.g. Claude Code, Cursor, Remotion, Supabase, SEO)..."
            aria-label="Search AI skills"
            className="skills-search-box__input"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => handleSearchChange('')}
              className="skills-search-box__clear"
              aria-label="Clear search query"
            >
              Clear
            </button>
          )}
        </div>

        <div className="skills-filter-bar" role="group" aria-label="Filter skills by category">
          {(['All', ...SKILL_CATEGORIES] as const).map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => handleCategoryChange(category)}
                className={`skills-filter-btn ${isActive ? 'skills-filter-btn--active' : ''}`}
                aria-pressed={isActive}
              >
                <span>{category}</span>
                <span className="skills-filter-btn__count">{categoryCounts[category] || 0}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Count Row */}
      <div className="skills-results-bar">
        <p className="skills-results-bar__text">
          Showing <strong className="skills-tabular">{visibleSkills.length}</strong> of{' '}
          <strong className="skills-tabular">{filteredSkills.length}</strong>{' '}
          {selectedCategory !== 'All' ? `skills in ${selectedCategory}` : 'published AI skills'}
          {filteredSkills.length !== initialSkills.length && (
            <span className="skills-tabular"> ({initialSkills.length} total)</span>
          )}
        </p>
        {(searchQuery || selectedCategory !== 'All') && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="skills-reset-link"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Skills Grid or Empty State */}
      {filteredSkills.length === 0 ? (
        <div className="skills-empty-state">
          <h2 className="skills-empty-state__title">No matching AI skills found</h2>
          <p className="skills-empty-state__desc">
            {searchQuery
              ? `No published skills matched "${searchQuery}". Try a broader term or switch category.`
              : 'No published skills are currently listed in this category.'}
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="skill-copy-btn skill-copy-btn--primary"
          >
            View All Skills
          </button>
        </div>
      ) : (
        <>
          <div className="skills-grid">
            {visibleSkills.map((skill) => (
              <Link key={skill.slug} href={`/skills/${skill.slug}`} className="skill-card">
                <div className="skill-card__top">
                  <span className="skill-card__category">{skill.category}</span>
                  {skill.copies_count > 0 ? (
                    <span className="skill-card__copies skills-tabular">
                      {skill.copies_count.toLocaleString()} {skill.copies_count === 1 ? 'copy' : 'copies'}
                    </span>
                  ) : (
                    <span className="skill-ready-badge">
                      <span className="skill-ready-badge__dot" aria-hidden="true" />
                      Ready to copy
                    </span>
                  )}
                </div>

                <h2 className="skill-card__title">{skill.title}</h2>
                <p className="skill-card__desc">{skill.short_description}</p>

                <div className="skill-card__footer">
                  <div className="skill-card__meta">
                    <span>{skill.target_tools.join(' · ')}</span>
                    <span aria-hidden="true">·</span>
                    <span className="skills-tabular">
                      {skill.placeholders.length} {skill.placeholders.length === 1 ? 'field' : 'fields'}
                    </span>
                  </div>
                  <span className="skill-card__cta">Open Skill →</span>
                </div>
              </Link>
            ))}
          </div>

          {remainingCount > 0 && (
            <div className="skills-load-more">
              <button
                type="button"
                onClick={handleLoadMore}
                className="skills-load-more__btn"
              >
                Show {Math.min(PAGE_SIZE, remainingCount)} More Skills ({remainingCount} remaining)
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
