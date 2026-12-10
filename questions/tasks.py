import requests
from celery import shared_task
from django.conf import settings
from django.core.mail import send_mail
from .models import Answer
from .sidebar import refresh_tags, refresh_members


@shared_task(ignore_result=True)
def refresh_popular_tags():
    refresh_tags()


@shared_task(ignore_result=True)
def refresh_best_members():
    refresh_members()


@shared_task(ignore_result=True, autoretry_for=(requests.RequestException,), retry_backoff=True, max_retries=3)
def publish_answer(question_id, answer_id):
    response = requests.post(settings.CENTRIFUGO_API_URL,
        headers={'X-API-Key': settings.CENTRIFUGO_API_KEY},
        json={'method': 'publish', 'params': {
            'channel': f'questions:{question_id}', 'data': {'answer_id': answer_id}}}, timeout=5)
    response.raise_for_status()
    if response.json().get('error'):
        raise requests.RequestException(str(response.json()['error']))


@shared_task(ignore_result=True)
def notify_question_author(answer_id):
    answer = Answer.objects.select_related('question__author').filter(pk=answer_id).first()
    if not answer or not answer.question.author.email:
        return
    question = answer.question
    url = settings.SITE_URL + question.get_absolute_url()
    send_mail('Новый ответ на ваш вопрос',
              f'На вопрос «{question.title}» появился новый ответ.\n{url}',
              settings.DEFAULT_FROM_EMAIL, [question.author.email])
