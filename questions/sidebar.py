from datetime import timedelta
from django.core.cache import cache
from django.db.models import Count, Max
from django.utils import timezone
from dateutil.relativedelta import relativedelta
from .models import Tag, Question, Answer
from django.contrib.auth.models import User


def refresh_tags():
    cutoff = timezone.now() - relativedelta(months=3)
    tags = list(Tag.objects.filter(questions__created_at__gte=cutoff)
                .annotate(total=Count('questions')).order_by('-total', 'name')[:10])
    cache.set('sidebar:tags', tags)
    return tags


def refresh_members():
    cutoff = timezone.now() - timedelta(days=7)
    scores = {}
    for model in (Question, Answer):
        rows = (model.objects.filter(created_at__gte=cutoff).order_by()
                .values('author_id').annotate(score=Max('rating'))
                .order_by('-score', 'author_id')[:10])
        for row in rows:
            pk, score = row['author_id'], row['score']
            scores[pk] = max(scores.get(pk, score), score)
    ids = sorted(scores, key=lambda pk: (-scores[pk], pk))[:10]
    users = User.objects.in_bulk(ids)
    members = [users[pk] for pk in ids if pk in users]
    cache.set('sidebar:members', members)
    return members


def sidebar_values():
    tags = cache.get('sidebar:tags')
    members = cache.get('sidebar:members')
    return {'popular_tags': refresh_tags() if tags is None else tags,
            'best_members': refresh_members() if members is None else members}
