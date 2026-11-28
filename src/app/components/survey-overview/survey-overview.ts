import { Component, computed, inject, OnInit, signal } from "@angular/core";
import { SurveyService } from "../../services/survey.service";
import { SurveyCard } from "../survey-card/survey-card";
import { SurveyDetails } from "../survey-details/survey-details";

@Component({
  imports: [SurveyCard, SurveyDetails],
  selector: "app-survey-overview",
  styleUrl: "./survey-overview.scss",
  templateUrl: "./survey-overview.html",
})
export class SurveyOverview {
  private readonly surveyService = inject(SurveyService);
  selectedTab = signal<"active" | "past">("active");

  surveys = signal<any[]>([]);
  expiringSurveys = signal<any[]>([]);
  activeSurveys = signal<any[]>([]);
  expiredSurveys = signal<any[]>([]);
  selectedCategory = signal<string>("all");

  displayedSurveys = computed(() => {
    const surveys = this.selectedTab() === "active" ? this.activeSurveys() : this.expiredSurveys();

    if (this.selectedCategory() === "all") {
      return surveys;
    }

    return surveys.filter((survey) => survey.category === this.selectedCategory());
  });

  allSurveys = computed(() => [...this.activeSurveys(), ...this.expiredSurveys()]);

  categories = computed(() => {
    const allCategories = this.allSurveys().map((survey) => survey.category);
    return [...new Set(allCategories)];
  });

  async ngOnInit() {
    const surveys = await this.surveyService.getAllSurveysData();
    this.surveys.set(surveys);

    const expiringSurveys = await this.surveyService.getExpiringSurveysData();
    this.expiringSurveys.set(expiringSurveys);

    const activeSurveys = await this.surveyService.getActiveSurveysData();
    this.activeSurveys.set(activeSurveys);

    const expiredSurveys = await this.surveyService.getExpiredSurveysData();
    this.expiredSurveys.set(expiredSurveys);
  }

  onCategoryChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.selectedCategory.set(target.value);
    console.log(this.selectedCategory());
  }
}
